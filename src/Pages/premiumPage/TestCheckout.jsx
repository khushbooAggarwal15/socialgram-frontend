import { useState } from "react";
import {
  AccountBalanceOutlined,
  CheckCircle,
  CreditCardOutlined,
  ErrorOutline,
  PhoneIphoneOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  Typography,
} from "@mui/material";
import DialogShell from "components/DialogShell";

const PROCESSING_MS = 1500;

// Sample details only: nobody should type real ones into a pretend checkout.
const METHODS = [
  { id: "upi", label: "UPI", detail: "success@test", Icon: PhoneIphoneOutlined },
  {
    id: "card",
    label: "Card",
    detail: "Test card ending in 1111",
    Icon: CreditCardOutlined,
  },
  {
    id: "bank",
    label: "Net banking",
    detail: "Test Bank",
    Icon: AccountBalanceOutlined,
  },
];

const Result = ({ icon, title, text, children }) => (
  <Box textAlign="center" px={3} py={5} role="status">
    {icon}
    <Typography fontSize={20} fontWeight={700} mt={2}>
      {title}
    </Typography>
    <Typography color="text.secondary" mt={0.5} mb={3}>
      {text}
    </Typography>
    {children}
  </Box>
);

/** A pretend payment window, used while there are no Razorpay keys. */
const TestCheckout = ({ price, days, onPay, onClose }) => {
  const [method, setMethod] = useState("upi");
  const [status, setStatus] = useState("choosing"); // processing, paid, failed
  const [error, setError] = useState("");

  const pay = async (shouldSucceed) => {
    setStatus("processing");
    await new Promise((resolve) => setTimeout(resolve, PROCESSING_MS));
    try {
      if (!shouldSucceed) throw new Error("The payment was declined.");
      await onPay();
      setStatus("paid");
    } catch (err) {
      setError(err.message);
      setStatus("failed");
    }
  };

  return (
    <DialogShell
      title="Checkout"
      maxWidth="xs"
      onClose={status === "processing" ? undefined : onClose}
      right={status === "processing" ? <span /> : undefined}
    >
      <Typography
        variant="body2"
        textAlign="center"
        fontWeight={600}
        py={0.75}
        color="#000000"
        bgcolor="#FFD166"
      >
        Test payment: no money will be taken
      </Typography>

      {status === "choosing" && (
        <Box p={3}>
          <Box display="flex" justifyContent="space-between" mb={3}>
            <Box>
              <Typography fontWeight={600}>Premium</Typography>
              <Typography color="text.secondary">{days} days</Typography>
            </Box>
            <Typography fontSize={24} fontWeight={800}>
              {price}
            </Typography>
          </Box>
          <Box
            role="radiogroup"
            aria-label="Payment method"
            display="flex"
            flexDirection="column"
            gap={1}
            mb={3}
          >
            {METHODS.map(({ id, label, detail, Icon }) => (
              <ButtonBase
                key={id}
                role="radio"
                aria-checked={method === id}
                onClick={() => setMethod(id)}
                sx={{
                  justifyContent: "flex-start",
                  gap: 2,
                  p: 1.5,
                  border: 1,
                  borderColor: method === id ? "primary.main" : "divider",
                  borderRadius: 1,
                  textAlign: "left",
                }}
              >
                <Icon color={method === id ? "primary" : "inherit"} />
                <Box>
                  <Typography fontWeight={600}>{label}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {detail}
                  </Typography>
                </Box>
              </ButtonBase>
            ))}
          </Box>
          <Button fullWidth variant="contained" size="large" onClick={() => pay(true)}>
            Pay {price}
          </Button>
          <Button
            fullWidth
            color="inherit"
            size="small"
            sx={{ mt: 1, color: "text.secondary" }}
            onClick={() => pay(false)}
          >
            Try a failed payment
          </Button>
        </Box>
      )}
      {status === "processing" && (
        <Result
          icon={<CircularProgress size={56} />}
          title="Processing payment"
          text="Please don't close this window."
        />
      )}
      {status === "paid" && (
        <Result
          icon={<CheckCircle color="success" sx={{ fontSize: 64 }} />}
          title="Payment successful"
          text="Your Premium badge is now active."
        >
          <Button fullWidth variant="contained" onClick={onClose}>
            Done
          </Button>
        </Result>
      )}
      {status === "failed" && (
        <Result
          icon={<ErrorOutline color="error" sx={{ fontSize: 64 }} />}
          title="Payment failed"
          text={error}
        >
          <Button
            fullWidth
            variant="contained"
            onClick={() => setStatus("choosing")}
          >
            Try again
          </Button>
        </Result>
      )}
    </DialogShell>
  );
};

export default TestCheckout;
