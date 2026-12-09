import EndpointClass from "../../../BaseEndpoint";

class UpdateOrganisationAccount extends EndpointClass {
  id: string = "";
  name: string = "";
  description: string = "";
  regNo: string = "";
  firstName: string = "";
  regDate: Date = new Date();
  phoneNumber: string = "";
  designation: string = "";
  facebook: string = "";
  instagram: string = "";
  website: string = "";
  address1: string = "";
  street: string = "";
  country: string = "";
  state: string = "";
  city: string = "";
  pin: string = "";
  shortCode: string = "";
  modules: any = [];

  constructor(id: string) {
    super(
      "/organization/cms/organization/{{1}}",
      EndpointClass.METHODS.PATCH,
      true,
      [id]
    );
  }

  input(
    id: string,
    name: string,
    description: string,
    firstName: string,
    regNo: string,
    regDate: Date,
    phoneNumber: string,
    designation: string,
    facebook: string,
    instagram: string,
    website: string,
    address1: string,
    street: string,
    country: string,
    state: string,
    city: string,
    pin: string,
    shortCode: string,
    modules: any
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.firstName = firstName;
    this.regNo = regNo;
    this.phoneNumber = phoneNumber;
    this.designation = designation;
    this.regDate = regDate;
    this.facebook = facebook;
    this.instagram = instagram;
    this.website = website;
    this.address1 = address1;
    this.street = street;
    this.country = country;
    this.state = state;
    this.city = city;
    this.pin = pin;
    this.shortCode = shortCode;
    this.modules = modules;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      id: this.id,
      name: this.name,
      description: this.description,
      regDate: this.regDate,
      regNo: this.regNo,
      phoneNumber: this.phoneNumber,
      designation: this.designation,
      firstName: this.firstName,
      facebook: this.facebook,
      instagram: this.instagram,
      website: this.website,
      address1: this.address1,
      street: this.street,
      country: this.country,
      state: this.state,
      city: this.city,
      pin: this.pin,
      shortCode: this.shortCode,
      module: this.modules,
    };

    return data;
  }
}

export default UpdateOrganisationAccount;
