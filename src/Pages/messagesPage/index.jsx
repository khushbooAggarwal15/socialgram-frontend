import { SendOutlined } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import { useParams } from "react-router-dom";
import Chat from "./Chat";
import ConversationList from "./ConversationList";

/** The list of chats with the open one beside it; one at a time on phones. */
const MessagesPage = () => {
  const { userId } = useParams();

  return (
    <Box
      display="flex"
      maxWidth={1100}
      mx="auto"
      // What is left between the bars or margins of the layout.
      height={{ xs: "calc(100dvh - 112px)", md: "calc(100vh - 64px)" }}
      border={{ md: 1 }}
      borderColor={{ md: "divider" }}
      borderRadius={{ md: 2 }}
      overflow="hidden"
    >
      <Box
        display={{ xs: userId ? "none" : "block", md: "block" }}
        width={{ xs: "100%", md: 340 }}
        flexShrink={0}
        borderRight={{ md: 1 }}
        borderColor={{ md: "divider" }}
        overflow="auto"
      >
        <ConversationList selectedId={userId} />
      </Box>
      {userId ? (
        <Chat key={userId} userId={userId} />
      ) : (
        <Box
          display={{ xs: "none", md: "flex" }}
          flexGrow={1}
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
        >
          <Box display="flex" p={3} mb={2} border={2} borderRadius="50%">
            <SendOutlined sx={{ fontSize: 40 }} />
          </Box>
          <Typography fontSize={20}>Your messages</Typography>
          <Typography color="text.secondary">
            Choose a friend to start chatting.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default MessagesPage;
