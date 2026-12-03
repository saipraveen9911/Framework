export class Helper {
  static convertPriceToNumber(price: string): number {
    const numberValue = price.replace(/[^0-9.]/g, "");
    return Number(numberValue);
  }

  static getProductDetails() {
    return {
      productName: "MacBook",
      productQuantity: "1",
      totalPrice: "$602.00",
    };
  }

  static getLoginDetails() {
    return {
      email: "praveen@yopmail.com",
      password: "praveen123",
    };
  }
}
