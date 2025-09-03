import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import complaintModal from 'c/complaintModal';

export default class Dashboard extends NavigationMixin(LightningElement) {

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
