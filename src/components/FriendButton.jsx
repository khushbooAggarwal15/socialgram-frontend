import { useState } from "react";
import { Button } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
  acceptFriendRequest,
  removeFriend,
  removeFriendRequest,
  sendFriendRequest,
} from "api";
import { setFriendState, showNotice } from "state";
import ConfirmDialog from "./ConfirmDialog";

/**
 * Sends, takes back or answers a friend request, or removes a friend. Shows
 * nothing for the signed-in user, or for friends when "addOnly" is set.
 */
const FriendButton = ({ friendId, name, variant = "text", addOnly, fullWidth }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.user?._id);
  const isFriend = useSelector((state) =>
    Boolean(state.user?.friends?.includes(friendId))
  );
  const isSent = useSelector((state) => state.sentRequests.includes(friendId));
  const isReceived = useSelector((state) =>
    state.receivedRequests.some(({ _id }) => _id === friendId)
  );

  if (friendId === userId || (addOnly && isFriend)) return null;

  const run = async (action) => {
    setIsSaving(true);
    try {
      dispatch(setFriendState(await action(friendId)));
    } catch (err) {
      dispatch(showNotice({ message: err.message }));
    } finally {
      setIsSaving(false);
    }
  };
  const common = {
    size: fullWidth ? "medium" : "small",
    fullWidth,
    disabled: isSaving,
    sx: { flexShrink: fullWidth ? 1 : 0 },
  };

  if (isFriend) {
    return (
      <>
        <Button
          {...common}
          variant={variant === "contained" ? "outlined" : variant}
          color="inherit"
          aria-label={`Remove friend ${name}`}
          onClick={() => setIsRemoving(true)}
        >
          Remove friend
        </Button>
        {isRemoving && (
          <ConfirmDialog
            title={`Remove ${name}?`}
            text="To be friends again, one of you has to send a new request."
            action="Remove"
            onConfirm={() => {
              setIsRemoving(false);
              run(removeFriend);
            }}
            onClose={() => setIsRemoving(false)}
          />
        )}
      </>
    );
  }
  if (isReceived) {
    return (
      <>
        <Button
          {...common}
          variant="contained"
          aria-label={`Accept ${name}`}
          onClick={() => run(acceptFriendRequest)}
        >
          Accept
        </Button>
        <Button
          {...common}
          color="inherit"
          aria-label={`Decline ${name}`}
          onClick={() => run(removeFriendRequest)}
        >
          Decline
        </Button>
      </>
    );
  }
  if (isSent) {
    return (
      <Button
        {...common}
        variant={variant === "contained" ? "outlined" : variant}
        color="inherit"
        aria-label={`Cancel request to ${name}`}
        onClick={() => run(removeFriendRequest)}
      >
        Requested
      </Button>
    );
  }
  return (
    <Button
      {...common}
      variant={variant}
      aria-label={`Add friend ${name}`}
      onClick={() => run(sendFriendRequest)}
    >
      Add friend
    </Button>
  );
};

export default FriendButton;
