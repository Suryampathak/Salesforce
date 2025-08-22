import { LightningElement, track } from 'lwc';
import getStorageSummary from '@salesforce/apex/UnifiedAuditController.getStorageSummary';
import getStorageBreakdown from '@salesforce/apex/UnifiedAuditController.getStorageBreakdown';
import { loadScript } from 'lightning/platformResourceLoader';
import chartjs from '@salesforce/resourceUrl/chartjs';

// ChartJS will be loaded as a static resource and injected at runtime.
export default class UnifiedAudit extends LightningElement {
  @track activeTab = 'storageSummary';
  @track storageSummary = null;
  @track storageBreakdown = null;
  @track loadingStorageSummary = false;
  @track loadingStorageBreakdown = false;

  licenseColumns = [
    { label: 'License Type', fieldName: 'licenseName' },
    { label: 'Users', fieldName: 'userCount', type: 'number' },
    { label: 'Data Storage (MB)', fieldName: 'dataMB', type: 'number' },
    { label: 'File Storage (MB)', fieldName: 'fileMB', type: 'number' }
  ];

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

renderedCallback() {
    if (this.chartJsInitialized) {
        return;
    }
    this.chartJsInitialized = true;

    loadScript(this, chartjs)
        .then(() => {
            // Chart.js is now loaded
            console.log('Chart.js loaded successfully');
        })
        .catch(error => {
            console.error('Error loading Chart.js', error);
        });
}


  handleTabActive(event) {
    this.activeTab = event.target.value;
    if (this.activeTab === 'storageSummary') {
      this.loadStorageSummary();
    } else if (this.activeTab === 'dataFileStorage') {
      this.loadStorageBreakdown();
    }
  }

  connectedCallback() {
    // initial load
    this.loadStorageSummary();
  }

  loadStorageSummary() {
    this.loadingStorageSummary = true;
    getStorageSummary()
      .then(result => {
        this.storageSummary = result;
        this._renderStorageDonut(result);
      })
      .catch(error => {
        // handle
      })
      .finally(() => (this.loadingStorageSummary = false));
  }

  loadStorageBreakdown() {
    this.loadingStorageBreakdown = true;
    getStorageBreakdown()
      .then(result => {
        this.storageBreakdown = result;
        this._renderObjectBar(result);
      })
      .catch(error => {
        // handle
      })
      .finally(() => (this.loadingStorageBreakdown = false));
  }

  _renderStorageDonut(data) {
    try {
      const canvas = this.template.querySelector('canvas[data-id="storageDonut"]');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      // cleanup previous chart
      if (this._donutChart) { this._donutChart.destroy(); }

      const labels = data.usageByLicense.map(r => r.licenseName);
      const dataset = data.usageByLicense.map(r => r.dataMB + r.fileMB);

      // Chart constructor (ChartJS) — keep colors default
      this._donutChart = new Chart(ctx, {
        type: 'doughnut',
        data: { labels, datasets: [{ data: dataset }] },
        options: { responsive: true }
      });
    } catch (e) {
        console.error(e);
    }
  }

  _renderObjectBar(data) {
    try {
      const canvas = this.template.querySelector('canvas[data-id="objectBar"]');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (this._barChart) { this._barChart.destroy(); }

      const labels = data.topObjects.map(o => o.objectName);
      const dataset = data.topObjects.map(o => o.storageMB);

      this._barChart = new Chart(ctx, {
        type: 'bar',
        data: { labels, datasets: [{ label: 'Storage MB', data: dataset }] },
        options: { responsive: true }
      });
    } catch (e) {
       console.error(e);
    }
  }
}