import { LightningElement, wire } from 'lwc';
import getContactList from '@salesforce/apex/ContactController.getContactList';

export default class FilteringAndSortingDemo extends LightningElement {
    headings = ["Id", "Name", "Title", "Email"]
    fullTableData = []
    filteredData = []
    timer
    filterBy="Name"

    sortedBy = 'Name'
    sortDirection = 'asc'
    @wire(getContactList)
    contactHandler({data, error}){
        if(data){
            console.log(this.fullTableData)
            this.fullTableData = data
            this.filteredData = data 
            this.filteredData = [...this.sortBy(data)]
        }
        if(error){
            console.error(error);
        }
    }

    get FilterByOptions(){
        return [
            {label:'All', value:'All'},
            {label:'Id', value:'Id'},
            {label:'Name', value:'Name'},
            {label:'Title', value:'Title'},
            {label:'Email', value:'Email'}
        ]
    }

    get sortByOptions(){
        return [
            {label:'All', value:'All'},
            {label:'Id', value:'Id'},
            {label:'Name', value:'Name'},
            {label:'Title', value:'Title'},
            {label:'Email', value:'Email'}
        ]
    }

    filterbyHandler(event){
        this.filterBy = event.target.value 
    }

    filterHandler(event){
        const {value} = event.target 
        window.clearTimeout(this.timer)
        if(value){
            this.timer = window.setTimeout(()=>{
                console.log(value)
                this.filteredData = this.fullTableData.filter(eachObj=>{
                    if(this.filterBy === 'All'){
                        return Object.keys(eachObj).some(key=>{
                            return eachObj[key].toLowerCase().includes(value)
                        })
                    }
                    else{
                        const val = eachObj[this.filterBy]? eachObj[this.filterBy]:''
                        return val.toLowerCase().includes(value)
                    }

                    // Below logic will filter each and every proprty of object
                    // return Object.keys(eachObj).some(key=>{
                    //     return eachObj[key].toLowerCase().includes(value)
                    // })
                })
            }, 500)
        }   
        else{
            this.filteredData = this.fullTableData
        
        }
    }

    sortHandler(event){
        this.sortedBy = event.target.value
        this.filteredData = [...this.sortedBy(this.filteredData)]
    }

    sortBy(data){
        const cloneData = [...data]
        cloneData.sort((a,b)=>{
            if(a[this.sortedBy] === b[this.sortedBy]){
                return 0
            }
            return this.sortDirection === 'desc'?
            a[this.sortedBy] > b[this.sortedBy] ? -1 : 1 :
            a[this.sortedBy] < b[this.sortedBy] ? -1 : 1
        })
        return cloneData
    }

}