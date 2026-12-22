import { ButtonBase } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { openStories } from "state";
import UserImage from "./UserImage";

/** A profile picture that opens the person's stories, if there are any. */
const StoryAvatar = ({ userId, name, image, size }) => {
  const dispatch = useDispatch();
  const group = useSelector((state) =>
    state.stories.find(({ user }) => user._id === userId)
  );
  if (!group) return <UserImage image={image} size={size} />;

  const isSeen = group.stories.every((story) => story.isSeen);
  return (
    <ButtonBase
      aria-label={`Open the story of ${name}`}
      onClick={() => dispatch(openStories({ userId }))}
      sx={{ borderRadius: "50%", flexShrink: 0 }}
    >
      <UserImage image={image} size={size} ring={isSeen ? "seen" : "new"} />
    </ButtonBase>
  );
};

export default StoryAvatar;
