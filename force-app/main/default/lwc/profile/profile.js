import { LightningElement, track, wire } from 'lwc';
import getProfile from '@salesforce/apex/ProfileController.getProfile';
import updateProfile from '@salesforce/apex/ProfileController.updateProfile';
import profileImg from '@salesforce/resourceUrl/profileImg';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class Profile extends LightningElement {
    @track name;
    @track email;
    @track phone;
    @track birthdate;
    @track gender;
    @track age;

    trailheadLogoUrl = profileImg;

    // Fetch profile from Apex
    @wire(getProfile)
    wiredProfile({ error, data }) {
        if (data) {
            this.name = data.Name;
            this.email = data.Email;
            this.phone = data.Phone;
            this.birthdate = data.Birthdate;
            this.gender = data.Gender__c;
            this.age = data.Age__c;
        } else if (error) {
            this.showToast('Error', 'Failed to load profile data', 'error');
        }
    }

    // Handle input changes
    handleInputChange(event) {
        const field = event.target.dataset.field;
        this[field] = event.target.value;
    }

    // Save changes
    async handleSave() {
        try {
            console.log('Saving profile...');
            console.log('Phone:', this.phone);
            console.log('Gender:', this.gender);
            console.log('Birthdate:', this.birthdate);
            const result = await updateProfile({
                phone: this.phone,
                gender: this.gender,
                birthdate: this.birthdate
            });
            console.log('Result:', result);
            console.log('Profile saved.');
            this.showToast('Success', 'Profile updated successfully', 'success');
        } catch (error) {
            console.error('Error saving profile:', error);
            this.showToast('Error', error.body ? error.body.message : 'Update failed', 'error');
        }
    }

    // Cancel button
    handleCancel() {
        location.reload();
    }

    // Utility: show toast
    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }
}
