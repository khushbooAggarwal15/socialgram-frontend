import { useEffect, useState } from "react";
import { Check, Verified } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { confirmPayment, createOrder, fetchPlan } from "api";
import UserImage from "components/UserImage";
import UserName from "components/UserName";
import { APP_NAME } from "config";
import { setPremium, showNotice } from "state";
import { payWithRazorpay } from "utils/razorpay";
import TestCheckout from "./TestCheckout";

const BASIC_FEATURES = [
  "Share posts and stories",
  "Chat with your friends",
  "Explore new people",
];

const formatPrice = ({ price, currency }) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price);

const PlanCard = ({ title, price, period, features, isHighlighted, children }) => (
  <Box
    component="section"
    display="flex"
    flexDirection="column"
    flex={1}
    p={3}
    border={isHighlighted ? 2 : 1}
    borderColor={isHighlighted ? "primary.main" : "divider"}
    borderRadius={2}
  >
    <Box display="flex" alignItems="center" gap={0.75}>
      <Typography component="h2" fontSize={18} fontWeight={700}>
        {title}
      </Typography>
      {isHighlighted && <Verified color="primary" fontSize="small" />}
    </Box>
    <Typography fontSize={32} fontWeight={800} mt={1}>
      {price}
      <Typography component="span" color="text.secondary" ml={0.75}>
        {period}
      </Typography>
    </Typography>
    <Box component="ul" p={0} my={2.5} flexGrow={1} sx={{ listStyle: "none" }}>
      {features.map((feature) => (
        <Box component="li" key={feature} display="flex" gap={1} mb={1.25}>
          <Check color="primary" fontSize="small" />
          <Typography>{feature}</Typography>
        </Box>
      ))}
    </Box>
    {children}
  </Box>
);

/** Compares the Basic and Premium plans, and takes the payment. */
const PremiumPage = () => {
  const [plan, setPlan] = useState(null);
  const [isPaying, setIsPaying] = useState(false);
  const [testOrder, setTestOrder] = useState(null);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);

  useEffect(() => {
    let isCurrent = true;
    fetchPlan()
      .then((data) => isCurrent && setPlan(data))
      .catch(
        (err) => isCurrent && dispatch(showNotice({ message: err.message }))
      );
    return () => {
      isCurrent = false;
    };
  }, [dispatch]);

  if (!plan || !user) return null;

  const activate = async (result) =>
    dispatch(setPremium(await confirmPayment(result)));

  const handlePay = async () => {
    setIsPaying(true);
    try {
      const order = await createOrder();
      if (order.mode === "test") {
        setTestOrder(order);
        return;
      }
      const result = await payWithRazorpay(order, {
        name: APP_NAME,
        description: `Premium for ${plan.days} days`,
        user,
      });
      if (!result) return;
      await activate(result);
      dispatch(
        showNotice({ message: "Welcome to Premium!", severity: "success" })
      );
    } catch (err) {
      dispatch(showNotice({ message: err.message }));
    } finally {
      setIsPaying(false);
    }
  };

  const payLabel = user.isPremium
    ? `Add ${plan.days} more days`
    : `Get Premium for ${formatPrice(plan)}`;

  return (
    <Box maxWidth={760} mx="auto" px={2} py={{ xs: 3, md: 2 }}>
      <Typography component="h1" fontSize={28} fontWeight={800} textAlign="center">
        {APP_NAME} Premium
      </Typography>
      <Typography color="text.secondary" textAlign="center" mt={0.5}>
        Stand out with a badge next to your name.
      </Typography>

      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        gap={1.5}
        my={4}
      >
        <UserImage image={user.picturePath} size={56} />
        <Box minWidth={0}>
          <UserName
            user={{ ...user, isPremium: true }}
            fontSize={18}
            badgeSize={20}
          />
          <Typography variant="body2" color="text.secondary">
            {user.isPremium
              ? `Premium until ${new Date(
                  user.premiumUntil
                ).toLocaleDateString([], { dateStyle: "long" })}`
              : "This is how others will see you"}
          </Typography>
        </Box>
      </Box>

      <Box display="flex" flexDirection={{ xs: "column", sm: "row" }} gap={2}>
        <PlanCard
          title="Basic"
          price="Free"
          period="forever"
          features={BASIC_FEATURES}
        >
          <Button disabled>
            {user.isPremium ? "Included" : "Your current plan"}
          </Button>
        </PlanCard>
        <PlanCard
          isHighlighted
          title="Premium"
          price={formatPrice(plan)}
          period={`for ${plan.days} days`}
          features={[
            "Everything in Basic",
            "Premium badge on your profile, posts and chats",
            "No automatic renewal",
          ]}
        >
          <Button
            variant="contained"
            disabled={isPaying || plan.mode === "off"}
            onClick={handlePay}
          >
            {plan.mode === "off" ? "Coming soon" : payLabel}
          </Button>
        </PlanCard>
      </Box>

      {plan.mode === "test" && (
        <Typography variant="body2" color="text.secondary" textAlign="center" mt={2}>
          Test mode: no money will be taken.
        </Typography>
      )}
      {testOrder && (
        <TestCheckout
          price={formatPrice(plan)}
          days={plan.days}
          onPay={() => activate({ orderId: testOrder.orderId })}
          onClose={() => setTestOrder(null)}
        />
      )}
    </Box>
  );
};

export default PremiumPage;
