import { LightningElement, track, wire } from 'lwc';
import getServiceRequestsForUser from '@salesforce/apex/ServiceRequestController.getServiceRequestsForUser';

export default class ServiceRequest extends LightningElement {
    @track serviceRequests;
    @track error;

    @wire(getServiceRequestsForUser)
    wiredRequests({ error, data }) {
        if (data) {
            this.serviceRequests = data;
            this.error = undefined;
            console.log(JSON.stringify(data));
        } else if (error) {
            this.error = error;
            this.serviceRequests = undefined;
            console.error(error);
        }
    }

    // Placeholder methods
    handleCancel(event) {
        const reqId = event.target.dataset.id;
        console.log('Cancel Request clicked for:', reqId);
    }

    handleViewDetails(event) {
        const reqId = event.target.dataset.id;
        console.log('View Details clicked for:', reqId);
    }
}
