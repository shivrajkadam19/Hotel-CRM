public with sharing class UserSessionUtil {
    // Get current running User Id
    public static Id getUserId() {
        return UserInfo.getUserId();
    }

    // Get Contact linked to the logged-in User
    public static Contact getCurrentContact() {
        List<User> sessionUser = [
            SELECT ContactId 
            FROM User 
            WHERE Id = :UserInfo.getUserId() 
            LIMIT 1
        ];
        if (!sessionUser.isEmpty() && sessionUser[0].ContactId != null) {
            return [
                SELECT Id, Name, Email, Phone, Gender__c, Birthdate, Age__c 
                FROM Contact 
                WHERE Id = :sessionUser[0].ContactId
                LIMIT 1
            ];
        }
        throw new AuraHandledException('No Contact linked to logged-in user.');
    }
}
