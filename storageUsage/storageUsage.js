import { LightningElement, wire, track } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import ChartJS from '@salesforce/resourceUrl/ChartJS';
import getObjectStorageSummary from '@salesforce/apex/ObjectStorageController.getObjectStorageSummary';

export default class ObjectStorage extends LightningElement {
    @track data = [];
    @track columns = [];
    error;
    chart;
    chartJsInitialized = false;

    connectedCallback() {
        this.columns = [
            { label: 'Object Name', fieldName: 'objectName' },
            { label: 'Record Count', fieldName: 'recordCount', type: 'number' },
            { label: 'Used MB', fieldName: 'usedMB', type: 'number' },
            { 
                label: 'Used % of Org Storage', 
                fieldName: 'usedPercentDisplay', 
                type: 'percent',
                typeAttributes: { minimumFractionDigits: 0, maximumFractionDigits: 0, step: 1 }
            }
        ];
    }

    @wire(getObjectStorageSummary)
    wiredStorage({ error, data }) {
        if (data) {
            const objectsToInclude = [
                'Account','Contact','Lead','Opportunity','Campaign',
                'Competitor_Product__c','Case','Project__c','Contract'
            ];

            this.data = data
                .filter(item => objectsToInclude.includes(item.objectName))
                .map(item => {
                    const usedPercent = item.usedPercent;
                    return {
                        ...item,
                        usedPercent: usedPercent / 100,
                        usedPercentDisplay: usedPercent
                    };
                });

            this.error = undefined;
            this.initializeChart();
        } else if (error) {
            this.error = error;
            this.data = [];
        }
    }

    renderedCallback() {
        if (this.chartJsInitialized) return;
        this.chartJsInitialized = true;

        loadScript(this, ChartJS)
            .then(() => this.initializeChart())
            .catch(error => { this.error = error; });
    }

    initializeChart() {
        if (!this.data || this.data.length === 0 || !window.Chart) return;

        const canvas = this.template.querySelector('canvas.pieChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        // Vibrant extended color palette
        const baseColors = [
            '#FF6B6B', '#4ECDC4', '#FFD93D', '#1A535C', '#FF9F40',
            '#5D3FD3', '#2ECC71', '#E74C3C', '#8E44AD', '#3498DB',
            '#F39C12', '#16A085'
        ];

        const chartData = {
            labels: this.data.map(item => item.objectName),
            datasets: [{
                label: 'Used MB',
                data: this.data.map(item => item.usedMB),
                backgroundColor: baseColors.slice(0, this.data.length),
                borderWidth: 2,
                borderColor: '#fff',
                hoverBorderColor: '#000',
                hoverOffset: 15,       // slice pops out on hover
            }]
        };

        if (this.chart) this.chart.destroy();

        // Custom plugin for center text
        const centerTextPlugin = {
            id: 'centerText',
            beforeDraw: (chart) => {
                const { width } = chart;
                const { height } = chart;
                const ctx = chart.ctx;
                ctx.save();
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#333';
                const total = this.data.reduce((sum, item) => sum + item.usedMB, 0);
                ctx.fillText(`Total: ${total.toFixed(1)} MB`, width / 2, height / 2);
                ctx.restore();
            }
        };

        this.chart = new window.Chart(ctx, {
            type: 'doughnut',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                animation: {
                    animateRotate: true,
                    animateScale: true
                },
                plugins: {
                    tooltip: {
                        enabled: true,
                        callbacks: {
                            label: function(context) {
                                let label = context.label || '';
                                let value = context.raw || 0;
                                return `${label}: ${value} MB`;
                            }
                        }
                    },
                    legend: {
                        display: true,
                        position: 'right',
                        labels: {
                            font: {
                                size: 13,
                                family: 'Arial'
                            },
                            boxWidth: 15
                        }
                    }
                }
            },
            plugins: [centerTextPlugin]
        });
    }

    get errorMessage() {
        if (!this.error) return '';
        if (this.error.body && this.error.body.message) return this.error.body.message;
        if (this.error.message) return this.error.message;
        return String(this.error);
    }
}