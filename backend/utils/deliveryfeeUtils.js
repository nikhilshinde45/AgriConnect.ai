const calculateDeliveryFee = (distanceInKM) => {
  const feePerKm = 2;
  return Number((distanceInKM * feePerKm).toFixed(2));
};

module.exports = {
    calculateDeliveryFee,
};
