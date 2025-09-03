import { LightningElement } from 'lwc';
import profileImg from '@salesforce/resourceUrl/profileImg';

export default class ProfilePage extends LightningElement {
    get trailheadLogoUrl() {
        return profileImg;
    }
}
