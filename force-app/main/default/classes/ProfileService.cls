public with sharing class ProfileService {
    // Fetch profile details of current user
    public static Contact getProfile() {
        return UserSessionUtil.getCurrentContact();
    }

    // Update basic profile fields
    public static void updateProfile(String phone, String gender, Date birthdate) {
        Contact c = UserSessionUtil.getCurrentContact();
        c.Phone = phone;
        c.Gender__c = gender;
        c.Birthdate = birthdate;
        update c;
    }

    // public static void updateProfileImage(Id fileId) {
    //     Contact c = UserSessionUtil.getCurrentContact();
    //     c.Profile_Image__c = fileId;
    //     update c;
    // }
}
