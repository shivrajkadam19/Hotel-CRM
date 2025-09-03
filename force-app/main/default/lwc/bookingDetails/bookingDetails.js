import { LightningElement, wire } from 'lwc';
import { NavigationMixin, CurrentPageReference } from 'lightning/navigation';

export default class BookingDetails extends NavigationMixin(LightningElement) {
    // @api name;

    bookingName;

    @wire(CurrentPageReference)
    getStateParameters(currentPageReference) {
        if (currentPageReference) {
            this.bookingName = currentPageReference.state.bookingName;
            console.log('Booking ID:', this.bookingName);
        }
    }

    navigateBack() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                pageName: 'booking__c'
            }
        });
    }
}
