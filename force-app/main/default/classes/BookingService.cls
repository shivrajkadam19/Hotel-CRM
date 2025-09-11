public with sharing class BookingService {
    public static Id createBooking(
        DateTime checkInDate,
        DateTime checkOutDate,
        Integer numberOfGuests
    ) {
        System.debug('--- ENTERING createReservation ---');
        System.debug('checkInDate: ' + checkInDate);
        System.debug('checkOutDate: ' + checkOutDate);
        System.debug('numberOfGuests: ' + numberOfGuests);

        try {
            if (checkInDate == null || checkOutDate == null) {
                System.debug('ERROR: One of the dates is null');
                throw new AuraHandledException('Check-In and Check-Out dates are required.');
            }
            if (checkOutDate <= checkInDate) {
                System.debug('ERROR: Check-Out Date <= Check-In Date');
                throw new AuraHandledException('Check-Out Date must be after Check-In Date.');
            }

            Reservation__c reservation = new Reservation__c();
            reservation.Check_In_Date__c = checkInDate;
            reservation.Check_Out_Date__c = checkOutDate;
            reservation.Number_of_Guests__c = numberOfGuests;
            reservation.Status__c = 'Requested';
            reservation.Payment_Status__c = 'Pending';

            // Debug Primary Contact
            Contact c = UserSessionUtil.getCurrentContact();
            System.debug('Fetched Contact: ' + c);
            if (c != null) {
                System.debug('Contact.Id: ' + c.Id);
                reservation.Primary_Contact__c = c.Id;
            } else {
                System.debug('WARNING: UserSessionUtil.getCurrentContact() returned NULL');
            }

            System.debug('Reservation to insert: ' + reservation);

            insert reservation;
            System.debug('Reservation inserted with Id: ' + reservation.Id);

            System.debug('--- EXITING createReservation SUCCESSFULLY ---');
            return reservation.Id;
        } catch (Exception e) {
            System.debug('--- ERROR in createReservation ---');
            System.debug('Message: ' + e.getMessage());
            System.debug('StackTrace: ' + e.getStackTraceString());
            throw new AuraHandledException('Apex Exception: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<Reservation__c> getBookingsForUser() {
        System.debug('--- ENTERING getBookingsForUser ---');
        List<Reservation__c> reservations = new List<Reservation__c>();

        try {
            // Get the logged-in user’s contact
            Contact currentContact = UserSessionUtil.getCurrentContact();
            System.debug('Fetched currentContact: ' + currentContact);

            if (currentContact == null || currentContact.Id == null) {
                System.debug('WARNING: No Contact linked to current user.');
                return reservations; // Return empty list
            }

            // Query reservations for this contact
            reservations = [
                SELECT Id, Name, Check_In_Date__c, Check_Out_Date__c, Status__c, Payment_Status__c, Number_of_Guests__c
                FROM Reservation__c
                WHERE Primary_Contact__c = :currentContact.Id
                ORDER BY CreatedDate DESC
            ];

            System.debug('Reservations fetched: ' + reservations.size());
            return reservations;

        } catch (Exception e) {
            System.debug('--- ERROR in getBookingsForUser ---');
            System.debug('Message: ' + e.getMessage());
            System.debug('StackTrace: ' + e.getStackTraceString());

            // return empty list safely instead of null
            return new List<Reservation__c>();
        } finally {
            System.debug('--- EXITING getBookingsForUser ---');
        }
    }


    public static Id cancelBooking(Id reservationId, String cancellationReason) {
        Reservation__c res = [
            SELECT Id, Status__c 
            FROM Reservation__c 
            WHERE Id = :reservationId
            LIMIT 1
        ];

        if (res.Status__c == 'Cancelled') {
            throw new AuraHandledException('Reservation already cancelled.');
        }

        res.Status__c = 'Cancelled';
        res.Cancellation_Reason__c = cancellationReason;
        update res;
        return res.Id;
    }

    public static Integer getPastBookingCount() {
        try {
            Integer results = [
                SELECT COUNT()
                FROM Reservation__c
                WHERE Status__c = 'Checked-Out' and
                Primary_Contact__c = :UserSessionUtil.getCurrentContact().Id 
            ];
            return results;
        } catch (Exception e) {
            System.debug('Error in getPastBookingCount: ' + e.getMessage());
            return 0;
        }
    }

    public static Integer getUpcommingBookingCount() {
        try {
            Integer results = [
                SELECT COUNT()
                FROM Reservation__c
                WHERE Status__c IN ('Requested','Confirmed') and
                Primary_Contact__c = :UserSessionUtil.getCurrentContact().Id 
            ];
            return results;
        } catch (Exception e) {
            System.debug('Error in getUpcommingBookingCount: ' + e.getMessage());
            return 0;
        }
    }

    public static List<Reservation_Line_Item__c> getRoomsForReservation(Id reservationId) {
        
        if (reservationId == null || String.isBlank(String.valueOf(reservationId))) {
            throw new AuraHandledException('Reservation Id cannot be null or empty.');
        }

        try {
            List<Reservation_Line_Item__c> rooms = [
                SELECT Id,
                    Name,
                    Reservation__c,
                    Price_per_Night__c,
                    Number_of_Nights__c,
                    Line_Total__c,
                    Room__r.Name,
                    Room__r.Room_Type__c,
                    Room__r.Capacity__c
                FROM Reservation_Line_Item__c
                WHERE Reservation__c = :reservationId
            ];
            System.debug(rooms);
            return rooms;

        } catch (Exception e) {
            throw new AuraHandledException('Error while fetching rooms: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static Reservation__c getBookingById(Id reservationId) {
        System.debug('--- ENTERING getBookingById ---');
        if (reservationId == null) {
            throw new AuraHandledException('Reservation Id cannot be null.');
        }
        try {
            Reservation__c reservation = [
                SELECT Id,
                       Name,
                       Check_In_Date__c,
                       Check_Out_Date__c,
                       Status__c,
                       Payment_Status__c,
                       Number_of_Guests__c,
                       Number_of_Nights__c,
                       Advance_Payment__c,
                       Total_Amount__c,
                       Cancellation_Reason__c
                FROM Reservation__c
                WHERE Id = :reservationId
                LIMIT 1
            ];
            return reservation;
        } catch (Exception e) {
            System.debug('Error in getBookingById: ' + e.getMessage());
            throw new AuraHandledException('Unable to fetch reservation.');
        }
    }

    public static Id confirmBooking(Id reservationId) {
        if (reservationId == null) {
            throw new AuraHandledException('Reservation Id cannot be null');
        }

        try {
            // Query the reservation record
            Reservation__c reservation = [
                SELECT Id, Status__c 
                FROM Reservation__c 
                WHERE Id = :reservationId
            ];

            // Update status
            reservation.Status__c = 'Confirmed';
            update reservation;

            return reservation.Id;
        } 
        catch (Exception e) {
            // Handle case where no reservation is found
            throw new AuraHandledException(e.getMessage());
        }
    }

    public static Id rejectBooking(Id reservationId, String cancellationReason) {
        if (reservationId == null) {
            throw new AuraHandledException('Reservation Id cannot be null');
        }
        if (String.isBlank(cancellationReason)) {
            throw new AuraHandledException('Cancellation reason is required to reject a booking');
        }

        try {
            Reservation__c reservation = [
                SELECT Id, Status__c, Cancellation_Reason__c 
                FROM Reservation__c 
                WHERE Id = :reservationId
            ];

            reservation.Status__c = 'Rejected';
            reservation.Cancellation_Reason__c = cancellationReason;
            update reservation;

            return reservation.Id;
        } 
        catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    public static List<Reservation__c> getPendingBookings() {
        return [
            SELECT Id, Name, Status__c, Check_In_Date__c
            FROM Reservation__c
            WHERE Status__c = 'Requested'
            ORDER BY CreatedDate DESC
        ];
    }
}

