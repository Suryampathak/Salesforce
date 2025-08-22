import { LightningElement } from 'lwc';
import {NavigationMixin} from 'lightning/navigation'

export default class NavigateToAuraComponent extends NavigationMixin(LightningElement) {
    navigateToAura(){
        this[NavigationMixin.Navigate]({
            type:"standard__component",
            attributes:{
                component:"c__AuraNavigation"
            },
            state:{
                "c__id":"347463746"
            }
        })
    }
}