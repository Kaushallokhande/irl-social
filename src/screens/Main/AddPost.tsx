import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, Image, Button, ActivityIndicator, Dimensions } from "react-native";
import { launchImageLibrary } from "react-native-image-picker";
import { StyleSheet } from "react-native";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";
import { ScrollView } from "react-native-gesture-handler";
import { uploadImage } from "../../utils/functions";
import { RootState } from "../../redux/store";
import { useSelector } from "react-redux";
import { showToast } from "../../utils/error";
import { apiCall } from "../../utils/api";
import DropDownPicker from "react-native-dropdown-picker";
import { DraggableGrid } from 'react-native-draggable-grid';

const width = Dimensions.get("screen").width;


const AddPost = ({ navigation }) => {
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const token = useSelector((state: RootState) => state?.auth?.token);
  const editorRef = useRef(null);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tags, setTags] = useState([]);
  const [tagsOpened, setTagsOpened] = useState(false);
  

  useEffect(() => {
    if( curUser && curUser?.profileID?.posts?.length >= 30) {
      showToast("Cannot post more than 30 posts");
      navigation.goBack();
    }
  },[curUser]);
  const handleMediaUpload = async () => {
    try {
      const result = await launchImageLibrary({ mediaType: "photo", selectionLimit: 5 });
      if (result.assets) {
        setMedia([...media, ...result.assets]);
      }
    } catch (err) {
      console.error("Error selecting media", err);
    }
  };
  const handleMediaUploadToServer = async () => {
    let uploadedUrls = [];

    for (const file of media) {
      console.log(file, curUser?._id, token)
      const uploadResponse = await uploadImage(file, curUser?._id, token);
      
      if (uploadResponse.statusCode==201) {
        uploadedUrls.push(uploadResponse?.data?.url);
      } else {
        console.log("Not success, ", uploadResponse?.data);
      }
      
    }

    return uploadedUrls;
  };
  const handleDragEnd = ({ data }) => {
    setMedia(data);
  };
  const handleRemoveMedia = (index) => {
    setMedia(media.filter((_, i) => i !== index));
  };
  const handleGetContent = async () => {
    const content = await editorRef.current?.getContentHtml();
    return content;
  };
  const handleSubmit = async () => {
    if(loading) return;
    const description = await handleGetContent();
    if(media.length == 0) {
        showToast("Please add media");
        return;
    } else if (tags.length == 0) {
        showToast("Please add tags");
        return;
    } else if (description.length == 0) {
        showToast("Please add description");
        return;
    }
    setLoading(true);
    try {
        console.log("sending to image upload loop");
        
        const mediaUrls = await handleMediaUploadToServer();
        
        console.log("back from image upload loop with response ", mediaUrls);
        const response = await apiCall("/posts", "post", {
            userID: curUser._id,
            description: description,
            media: mediaUrls,
            tags: tags,
          });
          console.log("got this post upload response", response);
    
          if (response.statusCode === 201) {
            showToast("Post created successfully!");
            navigation.goBack();
          } else {
            showToast(response.data.message || "Failed to create post");
          }
    } catch (error) {
      showToast(error?.message || "Error while creating post");
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>

      {/* Add Post Header */}
      <Text style={styles.headerText}>Add Post</Text>
      
      {/* Upload Media Button */}
      <TouchableOpacity onPress={handleMediaUpload} style={styles.buttonBody}>
        <Text style={{ color: "black" }}>Select Photos</Text>
      </TouchableOpacity>

      {/* Draggable Media List */}
      <View style={{ backgroundColor: "#f1f1f1", borderRadius: 10 }}>
        <DraggableGrid
          data={media.map((item, index) => ({ key: index.toString(), uri: item.uri || item }))}
          renderItem={(item, index) => (
            <View style={{ width: width * 0.3, height: width * 0.3, padding: 5 }}>
              <Image source={{ uri: item.uri }} style={{ width: "100%", height: "100%", borderRadius: 10 }} />
              <TouchableOpacity onPress={() => handleRemoveMedia(parseInt(item.key))} style={{ position: "absolute", top: 10, right: 10, backgroundColor: "#000", borderRadius: 20, height: 30, width: 30, justifyContent: "center", alignItems: "center" }}>
                <MaterialCommunityIcons name="trash-can" size={20} color="#FFF" />
              </TouchableOpacity>
              <View style={{ position: "absolute", top: 10, left: 10, backgroundColor: "#fff", borderRadius: 20, height: 30, width: 30, justifyContent: "center", alignItems: "center" }}>
                <Text style={{ color: "black" }}>{index+1}</Text>
              </View>
            </View>
          )}
          onDragRelease={(data) => setMedia(data.map((item) => media[parseInt(item.key)]))} 
          numColumns={3}  
          />
      </View>

      {/* Rich Text Editor */}
      <Text style={styles.labelText}>Write Description</Text>
      <RichEditor 
        ref={editorRef} 
        placeholder="Write your thoughts here..." 
        style={{ 
          flex: 1, 
          borderWidth: 1, 
          borderColor: "#ccc", 
          minHeight: 100, 
          maxHeight: 300 
        }}
      />

      {/* Toolbar for Formatting Options */}
      <RichToolbar
        style={{borderBottomLeftRadius: 15, borderBottomRightRadius: 15}}
        editor={editorRef}
        actions={[actions.setBold, actions.setItalic, actions.insertBulletsList, actions.insertOrderedList]}
      />

      {/* MultiSelect Dropdown */}
      <Text style={{...styles.labelText, marginTop: 20, marginBottom: 5}}>Select Tags</Text>
      <DropDownPicker
          open={tagsOpened}
          value={tags || []} 
          items={[
            { value: "Technology", label: "Technology" },
            { value: "Design", label: "Design" },
          ]}
          setOpen={setTagsOpened}
          setValue={(val) => {
              const selectedTags = typeof val === "function" ? val(tags || []) : val;
              setTags(selectedTags);
          }}
          multiple={true}
          mode="BADGE"  
          placeholder="Select interests"
          textStyle={{color: "#000"}}
          style={styles?.inputField}
      />

      {/* Buttons */}
      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity onPress={()=>{navigation.goBack()}} style={styles.buttonBody}>
            <Text style={{ color: "black" }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSubmit} style={{...styles.buttonBody, backgroundColor: "#d81b60", borderWidth: 0}}>
            <Text style={{ color: "#FFF" }}>{loading ? "Posting..." : "Post"}</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" color="#d81b60" />}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        padding: 20,
    },
    buttonBody: {
        borderWidth: 1,
        backgroundColor: "#f1f1f1",
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 10,
        marginBottom: 10,
        alignItems: "center",
        flex: 1,
    },
    headerText: {
      fontSize: 20,
      color: "#000",
      marginBottom: 20,
      fontWeight: "700"
    },
    labelText: {
      fontSize: 15,
      color: "#000",
      marginTop: 10,
      marginBottom: 5,
      fontWeight: "600"
    },
    inputField: {
      width: "100%",
      marginHorizontal: "auto",
      marginVertical: 5,
      height: 45,
      backgroundColor: '#FFF',
      borderRadius: 15,
      borderWidth: 1,
      borderColor: "#ccc",
      paddingVertical: 10,
      paddingHorizontal: 10,
      paddingLeft: 20,
      fontSize: 14,
      color: '#000',
    },  
    bottomButtonContainer: {
      flexDirection: "row", 
      justifyContent: "space-between", 
      marginTop: 20, 
      gap: 10 
    }
});

export default AddPost;
