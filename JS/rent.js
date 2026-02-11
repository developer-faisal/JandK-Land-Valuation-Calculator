const otherRent = document.getElementsByClassName("other-rent")[0];
const rent = document.getElementsByClassName("rent")[0];
const typeOfDeed = document.getElementById("typeOfDeed");
const years = document.getElementById("LeaseinYears");
const rentInput = document.getElementById("annualRent");
const gender = document.getElementById("gender");
const calBtn = document.getElementById("calBtn");
const popupContainer = document.querySelector("#rent-tables");
const backgroundOverlay = document.querySelector("#backgroundOverlayNew");
const resetBtn = document.querySelector("#Newreset");

otherRent.style.display = "flex";
rent.style.display = "none";

typeOfDeed.addEventListener("change", () => {
  const isRent = typeOfDeed.value === "rent";
  rent.style.display = isRent ? "flex" : "none";
  otherRent.style.display = isRent ? "none" : "flex";
});

resetBtn.addEventListener("click", () => {
  popupContainer.style.opacity = "0";
  popupContainer.style.visibility = "hidden";
  backgroundOverlay.style.opacity = "0";
  backgroundOverlay.style.visibility = "hidden";
});

calBtn.addEventListener("click", () => {
  const annualRent = parseFloat(rentInput.value) || 0;
  const leaseYears = parseInt(years.value, 10) || 0;

  if (typeOfDeed.value !== "rent") {
    return;
  }

  let regFee = annualRent * 0.001;
  const per = gender.value === "Male" ? 0.07 : gender.value === "Female" ? 0.03 : 0.05;

  let eStamp = 0;
  if (leaseYears >= 1 && leaseYears <= 5) {
    eStamp = annualRent * 0.02;
  } else if (leaseYears >= 6 && leaseYears <= 10) {
    eStamp = annualRent * 1.5 * per;
  } else if (leaseYears >= 11 && leaseYears <= 20) {
    eStamp = annualRent * 3 * per;
  } else if (leaseYears >= 21 && leaseYears <= 29) {
    eStamp = annualRent * 5 * per;
  } else if (leaseYears >= 30) {
    eStamp = annualRent * 10 * per;
  }

  const serviceCharge = parseFloat(document.getElementById("ServiceCharges").value) || 0;

  if (annualRent <= 0) {
    years.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  popupContainer.style.display = "flex";
  backgroundOverlay.style.display = "block";
  popupContainer.style.opacity = "1";
  popupContainer.style.visibility = "visible";
  backgroundOverlay.style.opacity = "1";
  backgroundOverlay.style.visibility = "visible";

  eStamp = Math.round(eStamp);
  regFee = parseInt(roundToNearestTen(regFee), 10);
  const finalEstamp = parseInt(roundToNearestTen(eStamp), 10);
  const totalAmountToBePaid = regFee + serviceCharge + finalEstamp;

  document.getElementById("rentYear").innerText = leaseYears;
  document.getElementById("annualrentOP").innerText = formatNumberWithCommas(annualRent);
  document.getElementById("rentfinalEstamp").innerText = formatNumberWithCommas(finalEstamp);
  document.getElementById("rentRegistration").innerText = formatNumberWithCommas(regFee);
  document.getElementById("rentCharge").innerText = formatNumberWithCommas(serviceCharge);
  document.getElementById("renttotalAmountPaid").innerText = formatNumberWithCommas(totalAmountToBePaid);
});

function roundToNearestTen(number) {
  return Math.ceil(number / 10) * 10;
}

function formatNumberWithCommas(number) {
  return number
    .toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
    .replace(/\.00$/, "");
}
