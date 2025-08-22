import { LightningElement, wire } from 'lwc';
import getAccounts from '@salesforce/apex/MapControllerLwc.getAccounts'
import PostalCode from '@salesforce/schema/Asset.PostalCode';

export default class MapsInLwcDemo extends LightningElement {
    mapMarkers = []
    markersTitle = "Accounts Location"
    @wire(getAccounts)
    wireHandler({data, error}){
        if(data){
            console.log(data);
            this.formatResponse(data)
        }
        if(error){
            console.error(error);
        }
    }

    formatResponse(data){
        this.mapMarkers = data.map(item=>{
            return {
                location:{
                    street: item.BillingStreet||'',
                    city: item.BillingCity || '',
                    PostalCode:item.BillingPostalCode || '',
                    state:item.BillingState ||'',
                    country: item.BillingCountry ||'',
                },
                icon:'utility:salesforce1',
                title:item.Name,
                value:item.Name,
                description:item.description
            }
        })
        this.selectedMarker = this.mapMarkers.length && this.mapMarkers[0].value
    }

    callMarkerHandler(event){
        this.selectedMarker = event.detail.selectedMarker
    }
}