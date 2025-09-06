import { LightningElement, track, wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import getPastBookingCount from '@salesforce/apex/BookingController.getPastBookingCount';
import complaintModal from 'c/complaintModal';
import getUpcommingBookingCount from '@salesforce/apex/BookingController.getUpcommingBookingCount';
import getProfile from '@salesforce/apex/ProfileController.getProfile';
import getClosedRequestsCount from '@salesforce/apex/ServiceRequestController.getClosedRequestsCount';
import getOpenRequestsCount from '@salesforce/apex/ServiceRequestController.getOpenRequestsCount' ;
export default class Dashboard extends NavigationMixin(LightningElement) {

    @track past;
    @track upcoming;
    @track name;
    @track email;
    @track phone;
    @track profile;
    @track close;
    @track open;
    
    @wire(getPastBookingCount)
    wiredPastBookingCount({ error, data }) {
        console.log(data);
        if (data !== undefined) {
            console.log(data);
            this.past = data;
        } else if (error) {
            this.past = undefined;
            console.error(error);
        }
    }

    @wire(getUpcommingBookingCount)
    wiredUpcommingBookingCount({ error, data }) {
        console.log(data);
        if (data !== undefined) {
            console.log(data);
            this.upcoming = data;
        } else if (error) {
            this.upcoming = undefined;
            console.error(error);
        }
    }

    @wire(getProfile)
    wiredProfile({ error, data }) {
        if (data) {
            this.name = data.Name;
            this.email = data.Email;
            this.phone = data.Phone;
        } else if (error) {
            this.showToast('Error', 'Failed to load profile data', 'error');
        }
    }

    @wire(getClosedRequestsCount)
    wiredClosedRequestsCount({ error, data }) {
        console.log("close"+data);
        if (data !== undefined) {
            console.log(data);
            this.close = data;
        } else if (error) {
            this.close = undefined;
            console.error(error);
        }
    }

    @wire(getOpenRequestsCount) 
    wiredOpenRequestsCount({ error, data }) {
        console.log("open"+data);
        if (data !== undefined) {
            console.log(data);
            this.open = data;
        } else if (error) {
            this.open = undefined;
            console.error(error);
        }
    }

    handleNavigate(event) {
        // button ke data-page attribute ko read karo
        const pageName = event.target.dataset.page;

        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                pageName: pageName // ye Experience Cloud page ka API Name hai (Page Builder URL ke basis pe)
            }
        });
    }

    async openComplaintModal() {
        const result = await complaintModal.open({
            size: 'small'
        });

        if(result === 'submitted') {
            console.log('Complaint was submitted');
            // Here you can later trigger backend call
        }
    }
}
