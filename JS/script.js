document.addEventListener("DOMContentLoaded", () => {
  const perKanalRate = document.getElementById("perKanalRate");
  const calBtn = document.getElementById("calBtn");
  const kanal = document.getElementById("kanal");
  const marla = document.getElementById("marla");
  const typeOfDeed = document.getElementById("typeOfDeed");
  const sirsai = document.getElementById("sirsai");
  const sQft = document.getElementById("sqft");
  const gender = document.getElementById("gender");

  let result = 0;
  let eStamp = 0;
  let valuation = 0;

  calBtn.addEventListener("click", function (event) {
    event.preventDefault();

    if (typeOfDeed.value === "rent") {
      return;
    }

    const landValues = calculateLandValues();
    const deedPercentages = getDeedPercentages(typeOfDeed.value, gender.value);
    valuation = parseInt(document.getElementById("valuation-input").value, 10) || 0;

    result =
      landValues.kanalValue +
      landValues.marlaValue +
      landValues.sirsaiValue +
      landValues.sQftValue;

    const onlyLand = Math.round(result);
    const addVal = result + valuation;
    const final = Math.floor(addVal);

    eStamp = (final * deedPercentages.percenOfEstamp) / 100;

    let totalEstampValue = Math.round(eStamp);

    if (typeOfDeed.value === "gift") {
      totalEstampValue = 0;
    }

    let registationFee = (final * deedPercentages.percenOfReg) / 100;

    if (typeOfDeed.value === "gift" && registationFee >= 10000) {
      registationFee = 10000;
    }

    const displayValues = updateDOM(landValues, onlyLand, valuation, totalEstampValue, registationFee);

    const landValCheck = parseInt(perKanalRate.value, 10) || 0;

    if (landValCheck > 0) {
      popupContainer.style.display = "flex";
      backgroundOverlay.style.display = "block";
      setTimeout(() => {
        popupContainer.style.setProperty("opacity", "1");
        popupContainer.style.setProperty("visibility", "visible");
        backgroundOverlay.style.setProperty("opacity", "1");
        backgroundOverlay.style.setProperty("visibility", "visible");
      }, 300);

      saveCalculationLog({
        deedType: typeOfDeed.value,
        gender: gender.value,
        inputs: {
          perKanalRate: parseFloat(perKanalRate.value) || 0,
          kanal: parseFloat(kanal.value) || 0,
          marla: parseFloat(marla.value) || 0,
          sirsai: parseFloat(sirsai.value) || 0,
          sqft: parseFloat(sQft.value) || 0,
          valuation,
          serviceCharge: parseFloat(document.getElementById("ServiceCharges").value) || 0,
        },
        results: displayValues,
      });
    } else {
      perKanalRate.focus();
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  });

  function calculateLandValues() {
    let kanalValue = 0;
    let marlaValue = 0;
    let sirsaiValue = 0;
    let sQftValue = 0;

    const perKanalRateValue = parseFloat(perKanalRate.value);
    const kanalValueInput = parseFloat(kanal.value);
    const marlaValueInput = parseFloat(marla.value);
    const sirsaiValueInput = parseFloat(sirsai.value);
    const sQftValueInput = parseFloat(sQft.value);

    if (!isNaN(perKanalRateValue) && !isNaN(kanalValueInput)) {
      kanalValue = perKanalRateValue * kanalValueInput;
    }
    if (!isNaN(perKanalRateValue) && !isNaN(marlaValueInput)) {
      marlaValue = (perKanalRateValue / 20) * marlaValueInput;
    }
    if (!isNaN(perKanalRateValue) && !isNaN(sirsaiValueInput)) {
      sirsaiValue = (perKanalRateValue / 20 / 9) * sirsaiValueInput;
    }
    if (!isNaN(perKanalRateValue) && !isNaN(sQftValueInput)) {
      sQftValue = (perKanalRateValue / 20 / 9 / 30.25) * sQftValueInput;
    }

    return {
      kanalValue,
      marlaValue,
      sirsaiValue,
      sQftValue,
    };
  }

  function getDeedPercentages(type, selectedGender) {
    let percenOfEstamp = 0.0;
    let percenOfReg = 0.0;

    if (type === "sale") {
      if (selectedGender === "Male") {
        percenOfEstamp = 7;
        percenOfReg = 1.2;
      } else if (selectedGender === "Female") {
        percenOfEstamp = 3;
        percenOfReg = 1.2;
      } else if (selectedGender === "Both") {
        percenOfEstamp = 5;
        percenOfReg = 1.2;
      }
    } else if (type === "gift") {
      if (selectedGender === "Male") {
        percenOfEstamp = 7;
        percenOfReg = 0.5;
      } else if (selectedGender === "Female") {
        percenOfEstamp = 3;
        percenOfReg = 0.5;
      } else if (selectedGender === "Both") {
        percenOfEstamp = 5;
        percenOfReg = 0.5;
      }
    }

    return {
      percenOfEstamp,
      percenOfReg,
    };
  }

  function updateDOM(landValues, onlyLand, currentValuation, totalEstampValue, registationFee) {
    document.getElementById("kanalOutput").innerText = kanal.value || 0;
    document.getElementById("marlaOutput").innerText = marla.value || 0;
    document.getElementById("sirsaiOutput").innerText = sirsai.value || 0;
    document.getElementById("SqftOutput").innerText = sQft.value || 0;
    const sC = document.getElementById("ServiceCharges");
    const serviceCharge = parseFloat(sC.value) || 0;

    if (isNaN(currentValuation)) {
      currentValuation = 0;
    }
    const roundStamp = roundToNearestTen(totalEstampValue);
    const totalCostOfLand = formatNumberWithCommas(onlyLand);
    const finalEstamp = formatNumberWithCommas(roundStamp);
    const regFeeInt = roundToNearestTen(registationFee);
    const totalResgitationFee = formatNumberWithCommas(regFeeInt);

    const totalAmountToBePaid = regFeeInt + roundStamp + serviceCharge;
    const govtRate = parseInt(perKanalRate.value, 10) || 0;

    document.getElementById("TotatCostLand").innerText = totalCostOfLand;
    document.getElementById("valuation").innerText = formatNumberWithCommas(currentValuation);
    document.getElementById("finalEstamp").innerText = typeOfDeed.value === "gift" ? "exempt" : finalEstamp;
    document.getElementById("govt-rate").innerText = formatNumberWithCommas(govtRate);
    document.getElementById("Registration").innerText = totalResgitationFee;
    document.getElementById("consideration").innerText = formatNumberWithCommas(onlyLand + currentValuation);
    document.getElementById("Charge").innerText = formatNumberWithCommas(serviceCharge);
    document.getElementById("totalAmountPaid").innerHTML = formatNumberWithCommas(totalAmountToBePaid);

    return {
      onlyLand,
      valuation: currentValuation,
      estamp: roundStamp,
      registrationFee: regFeeInt,
      totalAmountToBePaid,
      calculatedLandValues: landValues,
    };
  }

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

  const popupContainer = document.querySelector("#all-tables");
  const backgroundOverlay = document.querySelector("#backgroundOverlay");
  const resetBtn = document.querySelector("#reset");

  resetBtn.addEventListener("click", () => {
    popupContainer.style.opacity = "0";
    popupContainer.style.visibility = "hidden";
    backgroundOverlay.style.opacity = "0";
    backgroundOverlay.style.visibility = "hidden";
  });
});

const shareBtn = document.getElementById("shareBtn");
shareBtn.addEventListener("click", shareTableInfo);

function shareTableInfo() {
  const tableInfo = getTableInfo();

  if (navigator.share) {
    navigator
      .share({
        title: "Table Information",
        text: tableInfo,
      })
      .then(() => console.log("Table shared successfully."))
      .catch((error) => console.error("Error sharing table:", error));
  } else {
    alert("Table sharing is not supported on this device.");
  }
}

function getTableInfo() {
  const kanalValue = document.getElementById("kanalOutput").innerText;
  const marlaValue = document.getElementById("marlaOutput").innerText;
  const sirsaiValue = document.getElementById("sirsaiOutput").innerText;
  const sqftValue = document.getElementById("SqftOutput").innerText;
  const totalCostOfLand = document.getElementById("TotatCostLand").innerText;
  const valuation = document.getElementById("valuation").innerText;
  const finalEstamp = document.getElementById("finalEstamp").innerText;
  const govtRate = document.getElementById("govt-rate").innerText;
  const registration = document.getElementById("Registration").innerText;
  const consideration = document.getElementById("consideration").innerText;
  const serviceCharge = document.getElementById("Charge").innerText;
  const totalAmountPaid = document.getElementById("totalAmountPaid").innerText;
  const typeOfDeed = document.getElementById("typeOfDeed").value;

  const tableInfo = ` 
  *FINAL VALUATION SUMMARY*
  Type : ${typeOfDeed} Deed
  --------------------------------
  *Land Information*
    Kanal: ${kanalValue}
    Marla: ${marlaValue}
    Sirsai: ${sirsaiValue}
    Sqft: ${sqftValue}
  --------------------------------
  *Rates*  
    Govt Rate Per Kanal: ${govtRate}
    Total Cost of Land: ${totalCostOfLand}
    Valuation: ${valuation}
    Total Consideration: ${consideration}
  -------------------------------
  *Fees Calculation*  
    eStamp: ${finalEstamp}
    Registration Fee: ${registration}
    Service Charge : ${serviceCharge}
  --------------------------------
    *Total Amount Paid: ${totalAmountPaid}*
  `;

  return tableInfo;
}

async function saveCalculationLog(logPayload) {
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
    console.error("Unable to save calculation log", error);
  }
}
