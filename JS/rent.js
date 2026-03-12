const otherRent = document.getElementsByClassName("other-rent")[0];
const rent = document.getElementsByClassName("rent")[0];
const typeOfDeed = document.getElementById("typeOfDeed");
const years = document.getElementById("LeaseinYears");
const rentInput = document.getElementById("annualRent");
const gender = document.getElementById("gender");
const calBtn = document.getElementById("calBtn");
const serviceCharges = document.getElementById("ServiceCharges");
const popupContainer = document.querySelector("#rent-tables");
const backgroundOverlay = document.querySelector("#backgroundOverlayNew");
const resetBtn = document.querySelector("#Newreset");

function setRentMode(isRent) {
  rent.style.display = isRent ? "grid" : "none";
  otherRent.style.display = isRent ? "none" : "grid";
}

function toggleRentModal(show) {
  if (show) {
    popupContainer.style.display = "flex";
    backgroundOverlay.style.display = "block";
    popupContainer.style.opacity = "1";
    popupContainer.style.visibility = "visible";
    backgroundOverlay.style.opacity = "1";
    backgroundOverlay.style.visibility = "visible";
    return;
  }

  popupContainer.style.opacity = "0";
  popupContainer.style.visibility = "hidden";
  backgroundOverlay.style.opacity = "0";
  backgroundOverlay.style.visibility = "hidden";
}

setRentMode(false);

typeOfDeed.addEventListener("change", () => {
  setRentMode(typeOfDeed.value === "rent");
});

resetBtn.addEventListener("click", () => {
  toggleRentModal(false);
});

calBtn.addEventListener("click", () => {
  if (typeOfDeed.value !== "rent") {
    return;
  }

  const annualRent = parseFloat(rentInput.value) || 0;
  const leaseYears = parseInt(years.value, 10) || 0;

  if (annualRent <= 0) {
    years.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  const serviceCharge = parseFloat(serviceCharges.value) || 0;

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

  saveRentCalculationLog({
    deedType: "rent",
    gender: gender.value,
    inputs: {
      leaseYears,
      annualRent,
      serviceCharge,
    },
    results: {
      estamp: finalEstamp,
      registrationFee: regFee,
      totalAmountToBePaid,
    },
  });

  toggleRentModal(true);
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

async function saveRentCalculationLog(logPayload) {
  try {
    await fetch("/api/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...logPayload,
        calculatedBy: navigator.userAgent || "Unknown User",
      }),
    });
  } catch (error) {
    console.error("Unable to save rent calculation log", error);
  }
}
