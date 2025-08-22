import { LightningElement, track } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import chartjs from '@salesforce/resourceUrl/chartjs';
import getStorageBreakdown from '@salesforce/apex/UnifiedAuditController.getStorageBreakdown';

export default class DataFileStorage extends LightningElement {
    @track storageBreakdown;
    @track loading = false;
    chartJsInitialized = false;
    barChart;

    objectColumns = [
        { label: 'Object', fieldName: 'objectName' },
        { label: 'Records', fieldName: 'records', type: 'number' },
        { label: 'Storage (MB)', fieldName: 'storageMB', type: 'number' }
    ];

    fileColumns = [
        { label: 'Repository / File Type', fieldName: 'fileType' },
        { label: 'Count', fieldName: 'count', type: 'number' },
        { label: 'Storage (MB)', fieldName: 'storageMB', type: 'number' }
    ];

    connectedCallback() {
        this.loadData();
    }

    renderedCallback() {
        if (this.chartJsInitialized) return;
        this.chartJsInitialized = true;
        loadScript(this, chartjs).then(() => {
            if (this.storageBreakdown) {
                this.renderChart();
            }
        });
    }

    loadData() {
        this.loading = true;
        getStorageBreakdown()
            .then(result => {
                this.storageBreakdown = result;
                this.renderChart();
            })
            .catch(err => console.error(err))
            .finally(() => this.loading = false);
    }

    renderChart() {
        if (!this.chartJsInitialized || !this.storageBreakdown) return;
        const ctx = this.template.querySelector('canvas[data-id="objectBar"]').getContext('2d');

        if (this.barChart) {
            this.barChart.destroy();
        }

        const labels = this.storageBreakdown.topObjects.map(o => o.objectName);
        const data = this.storageBreakdown.topObjects.map(o => o.storageMB);

        this.barChart = new Chart(ctx, {
            type: 'bar',
            data: { labels, datasets: [{ label: 'Storage MB', data }] },
            options: { responsive: true }
        });
    }
}
