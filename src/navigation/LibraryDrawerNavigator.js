// src/navigation/LibraryDrawerNavigator.js

import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import LibraryDrawerContent from "../components/LibraryDrawerContent";

import LibraryDashboardScreen from "../SchoolScreens/Library/LibraryDashboardScreen";
import LibraryBooksScreen from "../SchoolScreens/Library/LibraryBooksScreen";
import LibraryIssuedBooksScreen from "../SchoolScreens/Library/LibraryIssuedBooksScreen";
import MyTimetableScreen from "../SchoolScreens/MyTeaching/MyTimetableScreen";
import MySyllabusScreen from "../SchoolScreens/MyTeaching/MySyllabusScreen";
import MyHomeworkScreen from "../SchoolScreens/MyTeaching/MyHomeworkScreen";

const Drawer = createDrawerNavigator();

export default function LibraryDrawerNavigator({ route }) {
  const { libraryId, schoolId } = route.params || {};

  return (
    <Drawer.Navigator
      drawerContent={(props) => (
        <LibraryDrawerContent {...props} libraryId={libraryId} schoolId={schoolId} />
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
        name="LibraryDashboard"
        component={LibraryDashboardScreen}
        initialParams={{ libraryId, schoolId }}
      />      
      <Drawer.Screen
        name="LibraryBooks"
        component={LibraryBooksScreen}
        initialParams={{ libraryId, schoolId }}
      />
      <Drawer.Screen
        name="LibraryIssuedBooks"
        component={LibraryIssuedBooksScreen}
        initialParams={{ libraryId, schoolId }}
      />
       <Drawer.Screen name="MyTimetable" 
              component={ MyTimetableScreen}
              initialParams={{ libraryId,schoolId }}/>
      
            <Drawer.Screen name="MySyllabus" 
              component={MySyllabusScreen}
              initialParams={{ libraryId,schoolId }}/>
      
            <Drawer.Screen name="MyHomework" 
              component={MyHomeworkScreen}
              initialParams={{ libraryId,schoolId }}/>
    </Drawer.Navigator>
  );
}