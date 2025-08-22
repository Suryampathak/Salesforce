import { LightningElement, track } from 'lwc';

export default class HelloWorld extends LightningElement {
    fullname = "Zero to Hero"
    title = "aura"

    changeHandler(event){
        this.title = event.target.value;
    }    

    address = {
        city : 'Melbourne',
        postcode : 3008,
        country : 'Autralia'
    }

    trackHandler(event){
        this.address = {...this.address, "city": event.target.value}
        // this.address.city = event.target.value
    }

    // getters example
    users = ["John", "smith", "nik"]
    num1 = 10
    num2 = 20

    get firstUser(){
        return this.users[0]
    }

    get multiply(){
        return this.num1 * this.num2
    }

}