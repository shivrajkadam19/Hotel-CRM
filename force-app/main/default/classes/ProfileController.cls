public with sharing class ProfileController {
    @AuraEnabled(cacheable=true)
    public static Contact getProfile() {
        return ProfileService.getProfile();
    }

    @AuraEnabled
    public static void updateProfile(String phone, String gender, Date birthdate) {
        ProfileService.updateProfile(phone, gender, birthdate);
    }

    // @AuraEnabled
    // public static void updateProfileImage(Id fileId) {
    //     ProfileService.updateProfileImage(fileId);
    // }
}
