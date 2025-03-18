import React from "react";
import { View, Text, Button, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

const DateTimePickerComponent = ({show, setShow, date, setDate}) => {

    const onChange = (event: any, selectedDate: any) => {
        setShow(false);
        if (selectedDate) {
            setDate(selectedDate);
        }
    };
    if(!show || !date) {
        return null;
    }
    else
    return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <DateTimePicker
                value={date}
                mode="date" 
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={onChange}
            />
        </View>
    );
};

export default DateTimePickerComponent;
