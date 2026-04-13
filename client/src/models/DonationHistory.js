/**
 * Donation Model (Frontend)
 * Represents donation history data from the backend
 */

export class DonationHistory {
  constructor(id, donorName, donorEmail, bloodGroup, donationDate, units, location, status, notes, timestamp) {
    this.id = id;
    this.donorName = donorName;
    this.donorEmail = donorEmail;
    this.bloodGroup = bloodGroup;
    this.donationDate = donationDate;
    this.units = units;
    this.location = location;
    this.status = status; // 'Completed', 'Pending', 'Rejected'
    this.notes = notes;
    this.timestamp = timestamp;
  }

  static fromAPI(data) {
    return new DonationHistory(
      data._id || data.id,
      data.donorName,
      data.donorEmail,
      data.bloodGroup,
      data.donationDate,
      data.units,
      data.location,
      data.status,
      data.notes,
      data.timestamp
    );
  }

  toJSON() {
    return {
      id: this.id,
      donorName: this.donorName,
      donorEmail: this.donorEmail,
      bloodGroup: this.bloodGroup,
      donationDate: this.donationDate,
      units: this.units,
      location: this.location,
      status: this.status,
      notes: this.notes,
      timestamp: this.timestamp
    };
  }
}
