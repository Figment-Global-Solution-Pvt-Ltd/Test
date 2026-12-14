// context/SchoolContext.js
import React, { createContext, useContext, useState } from 'react';

const SchoolContext = createContext();

export const SchoolProvider = ({ children, initialSchoolId }) => {
  const [schoolId, setSchoolId] = useState(initialSchoolId || 1);

  return (
    <SchoolContext.Provider value={{ schoolId, setSchoolId }}>
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};