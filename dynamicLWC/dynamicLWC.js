import { LightningElement } from 'lwc';

export default class DynamicLWC extends LightningElement {
    name=''
    handleNameChange(event) {
        this.name = event.target.value;
    }
}