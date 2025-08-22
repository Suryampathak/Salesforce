import { LightningElement, track } from 'lwc';
import getFileStorageSummary from '@salesforce/apex/StorageController.getFileStorageSummary';
import { loadScript } from 'lightning/platformResourceLoader';
import CHARTJS from '@salesforce/resourceUrl/chartjs';

export default class StorageSummary extends LightningElement {
    @track limitsData;
    @track limitsError;
    chartJsInitialized = false;

    connectedCallback() {
        this.loadLimits();
    }

    async loadLimits() {
        // Fetch Limits via REST from client side
        try {
            const base = window.location.origin;
            const api = '/services/data/v56.0/limits/';
            const res = await fetch(api);
            if (!res.ok) throw new Error('Limits API fetch failed: ' + res.status);
            const json = await res.json();
            // Parse DataStorage and FileStorage nodes if present
            const data = json['DailyApiRequests'] ? json : json;
            // Defensive parsing - Limits API returns nodes like DataStorageMB / FileStorageMB
            const dataStorage = json['DataStorageMB'] || json['DataStorageMB'] || json['dataStorageMB'];
            // Many orgs expose DataStorageMB and FileStorageMB under top-level
            this.limitsData = {
                dataStorageMBUsed: (json?.DataStorageMB?.used) || (json?.DataStorageMB?.remaining) ? undefined : (json?.DataStorageMB?.used),
                dataStorageMBLimit: (json?.DataStorageMB?.limit),
                fileStorageMBUsed: (json?.FileStorageMB?.used),
                fileStorageMBLimit: (json?.FileStorageMB?.limit)
            };
        } catch (err) {
            this.limitsError = err.message;
        }

        // Also call Apex for ContentVersion totals (file storage)
        try {
            const fileSummary = await getFileStorageSummary();
            this.fileSummary = fileSummary;
            await this.initializeChart();
        } catch (err) {
            // ignore for now
        }
    }

    handleRefresh() {
        this.loadLimits();
    }

    renderedCallback() {
        if (this.chartJsInitialized) return;
        this.chartJsInitialized = true;
        loadScript(this, CHARTJS + '/chart.min.js')
            .then(() => this.initializeChart())
            .catch(error => {
                // handle error
            });
    }

    initializeChart() {
        if (!window.Chart) return;
        const canvas = this.template.querySelector('canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const fileBytes = (this.fileSummary && this.fileSummary.totalFileBytes) ? this.fileSummary.totalFileBytes : 0;
        const fileMB = fileBytes / (1024*1024);
        const dataMB = (this.limitsData && this.limitsData.dataStorageMBUsed) ? this.limitsData.dataStorageMBUsed : 0;
        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Data MB used', 'File MB (estimated from ContentVersion)'],
                datasets: [{
                    data: [dataMB || 0, Math.round(fileMB*100)/100],
                }]
            },
            options: { responsive: true }
        });
    }
}