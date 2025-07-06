import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import Slider from "@react-native-community/slider";
import DropDownPicker from "react-native-dropdown-picker";
import { apiCall } from "../../utils/api";
import { setPosts, setProfiles } from "../../redux/slices/contentSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { setProfilesFilter } from "../../redux/slices/filterSlice";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MultiSlider from "@ptomasroos/react-native-multi-slider";

const FiltersModal = ({ modalVisible, setModalVisible }) => {
  const dispatch = useDispatch();
  const [cities, setCities] = useState([]);
  const [cityOpen, setCityOpen] = useState(false);
  const [professionOpen, setProfessionOpen] = useState(false);
  const [interestOpen, setInterestOpen] = useState(false);
  const filters = useSelector((state: RootState) => state?.filter?.profilesFilter);

  useEffect(() => {
    async function fetchCities() {
      try {
        const response = await fetch(
          "https://overpass-api.de/api/interpreter?data=[out:json];area[name='India']->.searchArea;(node[place=city](area.searchArea););out;"
        );
        const data = await response.json();
        const cityList = data?.elements.map((el) => ({
          value: el?.tags.name?.toLowerCase(),
          label: el?.tags.name,
        }));
        setCities(cityList);
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    }
    fetchCities();
  }, []);

  const handleUpdateFilters = async () => {
    try {
        const response = await apiCall("/profile/filter", "post", filters);
        dispatch(setProfiles({ profiles: response?.data?.profiles }));
    } catch (err) {
        console.error("No profiles found");
    }
  };

  const handleProfessionChange = (val) => {
    const selectedProfession = typeof val === "function" ? val(filters?.profession || []) : val;
  
   
    if (selectedProfession.includes("All Professions")) {
      dispatch(setProfilesFilter({
        profilesFilter: { ...filters, profession: [] }
      }));
    } else {
      dispatch(setProfilesFilter({
        profilesFilter: { ...filters, profession: selectedProfession }
      }));
    }
  };
  

  return (
    
    <Modal
        animationType="fade"  
        transparent={true}     
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}  
        style={styles.modal}
    >
        <View style={styles.container}>
          <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={styles.header}>Filters</Text>
            <MaterialCommunityIcons 
              onPress={() => setModalVisible(false)} 
              name="close" size={26} color="#000" 
            />
          </View>
        

        <Text style={styles.label}>Location</Text>
        <DropDownPicker
            open={cityOpen}
            value={filters?.city || []} 
            items={cities}
            setOpen={setCityOpen}
            setValue={(val) => {
                const selectedCities = typeof val === "function" ? val(filters?.city || []) : val;
                dispatch(setProfilesFilter({ profilesFilter: { ...filters, city: selectedCities } }));
            }}
            multiple={true}
            mode="BADGE"  
            placeholder="Select cities"
            style={styles?.dropdown}
        />

        <Text style={styles.label}>Age Range</Text>
        <View style={styles.sliderContainer}>
            <MultiSlider
                values={[filters?.minAge, filters?.maxAge]} // Two handles
                min={18}
                max={50}
                step={1}
                allowOverlap={false} // Prevents the sliders from crossing each other
                snapped // Snaps to step values
                onValuesChange={(values) => {
                    dispatch(setProfilesFilter({ profilesFilter: { ...filters, minAge: values[0], maxAge: values[1] } }));
                }}
            />
            <Text style={styles.label}>{filters?.minAge} - {filters?.maxAge} years</Text>
        </View>

        {/* Profession Filter */}
        <Text style={styles.label}>Profession</Text>
        <DropDownPicker
            open={professionOpen}
            value={filters?.profession || []}
            items={[
            { value: "All Professions", label: "All Professions" },
            { value: "Software Engineer", label: "Software Engineer" },
            { value: "Designer", label: "Designer" },
            { value: "Marketing", label: "Marketing" },
            ]}
            setOpen={setProfessionOpen}
            setValue={handleProfessionChange}
            multiple={true} // ✅ Enable multi-selection
            mode="BADGE"  // Optional: Shows selected values as a badge
            placeholder="Select profession"
            style={styles?.dropdown}
        />

        {/* Interests Filter */}
        <Text style={styles.label}>Interests</Text>
        <DropDownPicker
            open={interestOpen}
            value={filters?.interests || []}
            items={[
            { value: "Technology", label: "Technology" },
            { value: "Design", label: "Design" },
            { value: "Innovation", label: "Innovation" },
            { value: "Entrepreneurship", label: "Entrepreneurship" },
            ]}
            setOpen={setInterestOpen}
            setValue={
                (val) => {
                    const selectedInterests = typeof val === "function" ? val(filters?.interests || []) : val;
                    dispatch(setProfilesFilter({ profilesFilter: { ...filters, interests: selectedInterests } }));
                }}
            multiple={true} // ✅ Enable multi-selection
            mode="BADGE"
            placeholder="Select interests"
            style={styles.dropdown}
        />

        {/* Apply Filters Button */}
        <TouchableOpacity style={styles.button} onPress={handleUpdateFilters}>
            <Text style={styles.buttonText}>Apply Filters</Text>
        </TouchableOpacity>
        </View>
    </Modal>
  );
};

export default FiltersModal;

const styles = StyleSheet.create({
  container: {
    width: "90%",
    alignSelf: "center",
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 10,
    marginTop: 20,
    position: "absolute",
    top: 42,
  },
  modal: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)"
  },
  header: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#000",
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 10,
    color: "#000",
  },
  dropdown: {
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    color: "#000",
    zIndex: 100,
  },
  sliderContainer: {
    flexDirection: "column",
    alignItems: "center",
    marginTop: 5,
    color: "#000",
  },
  slider: {
    width: "100%",
  },
  button: {
    backgroundColor: "#d81b60",
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
