/**
 * User Model
 * Defines the data structure for different user types
 */

export class Donor {
  constructor(id, name, email, bloodGroup, phone, address, lastDonationDate) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.bloodGroup = bloodGroup;
    this.phone = phone;
    this.address = address;
    this.lastDonationDate = lastDonationDate;
  }

  static fromAPI(data) {
    return new Donor(
      data.id || data._id,
      data.name,
      data.email,
      data.bloodGroup,
      data.phone,
      data.address,
      data.lastDonationDate
    );
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      bloodGroup: this.bloodGroup,
      phone: this.phone,
      address: this.address,
      lastDonationDate: this.lastDonationDate
    };
  }
}

export class Hospital {
  constructor(id, name, email, phone, address, city, registrationNumber) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.address = address;
    this.city = city;
    this.registrationNumber = registrationNumber;
  }

  static fromAPI(data) {
    return new Hospital(
      data.id || data._id,
      data.name,
      data.email,
      data.phone,
      data.address,
      data.city,
      data.registrationNumber
    );
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      phone: this.phone,
      address: this.address,
      city: this.city,
      registrationNumber: this.registrationNumber
    };
  }
}

export class Admin {
  constructor(id, username, email) {
    this.id = id;
    this.username = username;
    this.email = email;
  }

  static fromAPI(data) {
    return new Admin(
      data.id || data._id,
      data.username,
      data.email
    );
  }

  toJSON() {
    return {
      id: this.id,
      username: this.username,
      email: this.email
    };
  }
}
