/**
 * BloodRequest Model
 * Defines the data structure for blood requests
 */

export class BloodRequest {
  constructor(
    id,
    hospitalId,
    bloodGroup,
    quantity,
    urgency,
    reason,
    requiredDate,
    status,
    createdAt,
    hospitalName
  ) {
    this.id = id;
    this.hospitalId = hospitalId;
    this.bloodGroup = bloodGroup;
    this.quantity = quantity;
    this.urgency = urgency; // 'urgent', 'normal'
    this.reason = reason;
    this.requiredDate = requiredDate;
    this.status = status; // 'pending', 'fulfilled', 'cancelled'
    this.createdAt = createdAt;
    this.hospitalName = hospitalName;
  }

  static fromAPI(data) {
    return new BloodRequest(
      data.id || data._id,
      data.hospitalId || data.hospital?._id,
      data.bloodGroup,
      data.quantity,
      data.urgency,
      data.reason,
      data.requiredDate,
      data.status,
      data.createdAt,
      data.hospitalName || data.hospital?.name
    );
  }

  toJSON() {
    return {
      id: this.id,
      hospitalId: this.hospitalId,
      bloodGroup: this.bloodGroup,
      quantity: this.quantity,
      urgency: this.urgency,
      reason: this.reason,
      requiredDate: this.requiredDate,
      status: this.status,
      createdAt: this.createdAt,
      hospitalName: this.hospitalName
    };
  }
}
