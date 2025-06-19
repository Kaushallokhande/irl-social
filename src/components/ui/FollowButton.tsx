// FollowButton.jsx
import React from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {followUser} from '../../redux/slices/contentSlice';
import {TouchableOpacity, Text} from 'react-native';
import {RootState} from '../../redux/store';

const FollowButton = ({targetUserId}) => {
  const dispatch = useDispatch();
  const profiles = useSelector((state: RootState) => state?.content?.profiles);
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const isFollowing = profiles.following?.includes(targetUserId);

  const handleFollowClick = (targetUserId) => {
    if (!isFollowing) {
      // console.log('true');
      console.log(targetUserId);
      dispatch(
        followUser({targetUserId: targetUserId, curUserId: curUser?._id}),
      );
    }
  };

  return (
    <TouchableOpacity
      onPress={handleFollowClick(targetUserId)}
      style={{
        backgroundColor: isFollowing ? 'gray' : 'blue',
        padding: 10,
        borderRadius: 5,
      }}>
      <Text style={{color: 'white'}}>
        {isFollowing ? 'Following' : 'Follow'}
      </Text>
    </TouchableOpacity>
  );
};

export default FollowButton;
