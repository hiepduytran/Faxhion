import {
  PayPalScriptProvider,
  PayPalButtons,
  usePayPalScriptReducer,
} from "@paypal/react-paypal-js";
import { useEffect } from "react";
import toast from "react-hot-toast";

const style = { layout: "vertical" };

const ButtonWrapper = ({
  currency,
  showSpinner,
  amount,
  handlePaymentSuccess,
}) => {
  const [{ isPending, options }, dispatch] = usePayPalScriptReducer();

  useEffect(() => {
    dispatch({
      type: "resetOptions",
      value: { ...options, currency },
    });
  }, [currency, showSpinner]);

  return (
    <>
      {showSpinner && isPending && <div className="spinner" />}
      <PayPalButtons
        style={style}
        createOrder={(_data, actions) =>
          actions.order
            .create({
              purchase_units: [
                { amount: { currency_code: currency, value: amount } },
              ],
            })
            .then((orderID) => orderID)
        }
        onApprove={async (_data, actions) => {
          return actions.order.capture().then(async (res) => {
            if (res.status === "COMPLETED") {
              await handlePaymentSuccess(res.id);
              toast.success("Payment successful!");
            } else {
              toast.error("Payment failed!");
            }
          });
        }}
      />
    </>
  );
};

export default function Paypal({ amount, handlePaymentSuccess }) {
  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID || "test";
  return (
    <div style={{ maxWidth: "750px", minHeight: "200px" }}>
      <PayPalScriptProvider
        options={{ clientId, components: "buttons", currency: "USD" }}
      >
        <ButtonWrapper
          currency="USD"
          amount={amount}
          handlePaymentSuccess={handlePaymentSuccess}
          showSpinner={false}
        />
      </PayPalScriptProvider>
    </div>
  );
}
