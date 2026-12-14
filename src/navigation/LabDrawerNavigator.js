// navigation/LabDrawerNavigator.js
import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import LabDrawerContent from "../components/LabDrawerContent";

import LabBookingsScreen from "../SchoolScreens/Lab/LabBookingsScreen";
import LabInventoryScreen from "../SchoolScreens/Lab/LabInventory"; // existing
import MyTimetableScreen from "../SchoolScreens/MyTeaching/MyTimetableScreen";
import MySyllabusScreen from "../SchoolScreens/MyTeaching/MySyllabusScreen";
import MyHomeworkScreen from "../SchoolScreens/MyTeaching/MyHomeworkScreen";

const Drawer = createDrawerNavigator();

export default function LabDrawerNavigator({ route }) {
  const { labId, schoolId } = route.params || {};

  return (
    <Drawer.Navigator
      drawerContent={(props) => (
        <LabDrawerContent {...props} labId={labId} schoolId={schoolId} />
      )}
      screenOptions={{
        headerShown: false,
        drawerType: "slide",
        overlayColor: "transparent",
        drawerStyle: {
          width: 290,
          backgroundColor: "#071828",
        },
        sceneContainerStyle: {
          backgroundColor: "#f4f7fb",
        },
      }}
    >
      <Drawer.Screen
        name="LabBookings"
        component={LabBookingsScreen}
        initialParams={{ labId, schoolId }}
      />
      <Drawer.Screen
        name="LabInventory"
        component={LabInventoryScreen}
        initialParams={{ labId, schoolId }}
      />
          <Drawer.Screen name="MyTimetable" 
                    component={ MyTimetableScreen}
                    initialParams={{ labId,schoolId }}/>
            
                  <Drawer.Screen name="MySyllabus" 
                    component={MySyllabusScreen}
                    initialParams={{ labId,schoolId }}/>
            
                  <Drawer.Screen name="MyHomework" 
                    component={MyHomeworkScreen}
                    initialParams={{ labId,schoolId }}/>

    </Drawer.Navigator>
  );
}