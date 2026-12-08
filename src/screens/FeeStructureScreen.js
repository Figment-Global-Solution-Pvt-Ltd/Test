
// ========================== New uat api code =====


// // screens/FeeStructureScreen.js
// import React, { useState, useEffect, useMemo, useContext } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   Alert,
//   ActivityIndicator,
//   Switch,
// } from 'react-native';
// import { Picker } from '@react-native-picker/picker';
// import { MaterialIcons } from '@expo/vector-icons';
// import { useRoute } from '@react-navigation/native';
// import { API_URL } from '@env';
// import { AuthContext } from '../context/AuthContext';
// import {SafeAreaView} from "react-native-safe-area-context"
// import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// const ADMISSION_TYPES = ['Fresh', 'Regular', 'Re-Admission'];

// export default function FeeStructureScreen({navigation}) {
//   const { userData } = useContext(AuthContext);
//   const route = useRoute();
//   const urlSchoolId = route.params?.schoolId || null;
//   const isSchoolContext = Boolean(urlSchoolId);
//   const isAdmin = userData?.role === 'ADMIN';

//   // ── State ──
//   const [schools, setSchools] = useState([]);
//   const [selectedSchool, setSelectedSchool] = useState(urlSchoolId || '');
//   const [fees, setFees] = useState([]);
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // Create modal
//   const [modalOpen, setModalOpen] = useState(false);
//   const [selectedClasses, setSelectedClasses] = useState([]);
//   const [feeTypes, setFeeTypes] = useState([{ fee_type_name: 'Incidental Fee', fee_amount: '' }]);
//   const [feeAdmissionType, setFeeAdmissionType] = useState('all');
//   const [applyConfirm, setApplyConfirm] = useState(false);

//   // Delete confirm
//   const [deleteConfirm, setDeleteConfirm] = useState(null);

//   // Installment matrix
//   const [installmentModal, setInstallmentModal] = useState(null);
//   const [instColumns, setInstColumns] = useState([]);
//   const [instCells, setInstCells] = useState({});
//   const [instAdmissionType, setInstAdmissionType] = useState('Fresh');
//   const [instCopyTo, setInstCopyTo] = useState([]);

//   // ── Fetch schools ──
//   useEffect(() => {
//     if (isSchoolContext) {
//       setSelectedSchool(urlSchoolId);
//       setLoading(false);
//       return;
//     }
//     fetch(`${API_URL}/schools`)
//       .then(res => res.json())
//       .then(data => {
//         setSchools(data);
//         if (!selectedSchool && data.length) setSelectedSchool(String(data[0].school_id));
//       })
//       .catch(() => {})
//       .finally(() => setLoading(false));
//   }, []);

//   // ── Fetch fees & classes ──
//   useEffect(() => {
//     if (!selectedSchool) return;
//     setLoading(true);
//     Promise.all([
//       fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`).then(r => r.json()),
//       fetch(`${API_URL}/classes?school_id=${selectedSchool}`).then(r => r.json()),
//     ])
//       .then(([feesData, classesData]) => {
//         setFees(feesData);
//         setClasses(classesData);
//       })
//       .catch(() => {})
//       .finally(() => setLoading(false));
//   }, [selectedSchool]);

//   // ── Helpers ──
//   const toggleClass = (classId) => {
//     setSelectedClasses(prev => {
//       const newSelection = prev.includes(classId)
//         ? prev.filter(id => id !== classId)
//         : [...prev, classId];
//       if (newSelection.length === 1) {
//         const existing = fees.find(f => f.class_id === newSelection[0]);
//         if (existing && existing.fee_types.length > 0) {
//           setFeeTypes(existing.fee_types.map(ft => ({
//             fee_type_name: ft.fee_type_name,
//             fee_amount: String(ft.fee_amount),
//           })));
//         }
//       }
//       return newSelection;
//     });
//   };

//   const addFeeType = () => setFeeTypes(prev => [...prev, { fee_type_name: '', fee_amount: '' }]);
//   const removeFeeType = (idx) => setFeeTypes(prev => prev.filter((_, i) => i !== idx));
//   const updateFeeType = (idx, field, value) => {
//     setFeeTypes(prev => prev.map((ft, i) => i === idx ? { ...ft, [field]: value } : ft));
//   };

//   const totalFees = feeTypes.reduce((sum, ft) => sum + parseFloat(ft.fee_amount || 0), 0);

//   const validateAndConfirm = () => {
//     if (!selectedClasses.length) {
//       Alert.alert('Please select at least one class.');
//       return;
//     }
//     if (feeTypes.some(ft => !ft.fee_type_name.trim())) {
//       Alert.alert('All fee types must have a name.');
//       return;
//     }
//     if (feeTypes.some(ft => ft.fee_amount === '' || ft.fee_amount === null || parseFloat(ft.fee_amount) < 0)) {
//       Alert.alert('All fee amounts must be 0 or greater.');
//       return;
//     }
//     setApplyConfirm(true);
//   };

//   const handleSubmit = async () => {
//     setApplyConfirm(false);
//     try {
//       const response = await fetch(`${API_URL}/fee-structure`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           class_ids: selectedClasses,
//           fee_types: feeTypes,
//           admission_type: feeAdmissionType === 'all' ? null : feeAdmissionType,
//         }),
//       });
//       const data = await response.json();
//       if (!response.ok) throw new Error(data.message || 'Failed to create fee structure.');
//       Alert.alert('Success', data.message || 'Fee structure saved successfully');
//       setModalOpen(false);
//       setSelectedClasses([]);
//       setFeeTypes([{ fee_type_name: 'Incidental Fee', fee_amount: '' }]);
//       setFeeAdmissionType('all');
//       const feesRes = await fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`).then(r => r.json());
//       setFees(feesRes);
//     } catch (err) {
//       Alert.alert('Error', err.message);
//     }
//   };

//   const handleDelete = async (feeId) => {
//     setDeleteConfirm(null);
//     try {
//       const response = await fetch(`${API_URL}/fee-structure/${feeId}`, { method: 'DELETE' });
//       if (!response.ok) throw new Error('Failed to delete.');
//       const feesRes = await fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`).then(r => r.json());
//       setFees(feesRes);
//       Alert.alert('Success', 'Fee structure deleted successfully');
//     } catch (err) {
//       Alert.alert('Error', err.message);
//     }
//   };

//   const handleEdit = (fee) => {
//     setSelectedClasses([fee.class_id]);
//     setFeeTypes(fee.fee_types.map(ft => ({ fee_type_name: ft.fee_type_name, fee_amount: String(ft.fee_amount) })));
//     setModalOpen(true);
//   };

//   // ── Installment functions ──
//   const openInstallments = (fee) => {
//     const matrixFeeTypes = fee.fee_types || [];
//     setInstallmentModal({ fee_id: fee.fee_id, class_name: fee.class_name, fee_types: matrixFeeTypes, admission_type: fee.admission_type });
//     const defaultType = fee.admission_type || 'Fresh';
//     setInstAdmissionType(defaultType);
//     setInstCopyTo([]);
//     loadInstallmentForType(fee.fee_id, defaultType);
//   };

//   const loadInstallmentForType = (feeId, admType) => {
//     fetch(`${API_URL}/fee-structure/${feeId}/installments?admission_type=${admType}`)
//       .then(r => r.json())
//       .then(data => {
//         const typedColumns = (data.columns || []).filter(c => c.admission_type === admType);
//         const cols = typedColumns.length > 0 ? typedColumns : [];
//         const mappedCols = cols.map(c => ({
//           label: c.label,
//           due_date: c.due_date ? c.due_date.slice(0, 10) : '',
//         }));
//         setInstColumns(mappedCols.length > 0 ? mappedCols : [{ label: 'First', due_date: '' }, { label: 'Second', due_date: '' }]);
//         const cellMap = {};
//         (data.cells || []).forEach(cell => {
//           const colIdx = typedColumns.findIndex(c => c.column_id === cell.column_id);
//           if (colIdx >= 0) cellMap[`${colIdx}_${cell.fee_type_id}`] = String(cell.amount);
//         });
//         setInstCells(cellMap);
//       })
//       .catch(() => {
//         setInstColumns([{ label: 'First', due_date: '' }, { label: 'Second', due_date: '' }]);
//         setInstCells({});
//       });
//   };

//   const ordinalLabel = (n) => {
//     const words = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
//     return words[n - 1] || `${n}th`;
//   };

//   const addInstColumn = () => {
//     setInstColumns(prev => [...prev, { label: ordinalLabel(prev.length + 1), due_date: '' }]);
//   };

//   const removeInstColumn = (colIdx) => {
//     setInstColumns(prev => prev.filter((_, i) => i !== colIdx));
//     setInstCells(prev => {
//       const next = {};
//       Object.entries(prev).forEach(([key, val]) => {
//         const [ci, ftId] = key.split('_');
//         const c = parseInt(ci);
//         if (c === colIdx) return;
//         const newC = c > colIdx ? c - 1 : c;
//         next[`${newC}_${ftId}`] = val;
//       });
//       return next;
//     });
//   };

//   const updateInstColumn = (colIdx, field, value) => {
//     setInstColumns(prev => prev.map((col, i) => i === colIdx ? { ...col, [field]: value } : col));
//   };

//   const updateInstCell = (colIdx, feeTypeId, value) => {
//     setInstCells(prev => ({ ...prev, [`${colIdx}_${feeTypeId}`]: value }));
//   };

//   const getCellAmount = (colIdx, feeTypeId) => {
//     const v = instCells[`${colIdx}_${feeTypeId}`];
//     return v !== undefined ? v : '';
//   };

//   const instColTotals = useMemo(() => {
//     return instColumns.map((_, colIdx) =>
//       (installmentModal?.fee_types || []).reduce((sum, ft) => {
//         return sum + parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
//       }, 0)
//     );
//   }, [instColumns, instCells, installmentModal]);

//   const instRowTotals = useMemo(() => {
//     if (!installmentModal) return {};
//     const totals = {};
//     (installmentModal.fee_types || []).forEach(ft => {
//       totals[ft.fee_type_id] = instColumns.reduce((sum, _, colIdx) => {
//         return sum + parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
//       }, 0);
//     });
//     return totals;
//   }, [instColumns, instCells, installmentModal]);

//   const instGrandTotal = instColTotals.reduce((s, t) => s + t, 0);

//   const handleSaveInstallmentMatrix = async () => {
//     if (instColumns.length === 0) {
//       Alert.alert('Add at least one installment column.');
//       return;
//     }
//     if (instColumns.some(c => !c.label.trim())) {
//       Alert.alert('All installment columns must have a label.');
//       return;
//     }

//     const feeTypes = installmentModal?.fee_types || [];
//     for (const ft of feeTypes) {
//       const rowTotal = instRowTotals[ft.fee_type_id] || 0;
//       const expected = parseFloat(ft.fee_amount || 0);
//       if (Math.abs(rowTotal - expected) > 0.01) {
//         Alert.alert(
//           `Row total for "${ft.fee_type_name}" must equal ₹${expected.toLocaleString()} (currently ₹${rowTotal.toLocaleString()}).`
//         );
//         return;
//       }
//     }

//     const columns = instColumns.map((col, idx) => ({
//       label: col.label,
//       due_date: col.due_date || null,
//       sort_order: idx,
//     }));

//     const cells = [];
//     feeTypes.forEach(ft => {
//       instColumns.forEach((_, colIdx) => {
//         const amt = parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
//         cells.push({ column_index: colIdx, fee_type_id: ft.fee_type_id, amount: amt });
//       });
//     });

//     try {
//       const response = await fetch(`${API_URL}/fee-structure/${installmentModal.fee_id}/installments`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ columns, cells, admission_type: instAdmissionType, copy_to: instCopyTo }),
//       });
//       if (!response.ok) throw new Error('Failed to save.');
//       Alert.alert('Success', `Installment matrix saved for ${[instAdmissionType, ...instCopyTo].join(', ')}.`);
//       setInstCopyTo([]);
//       const feesRes = await fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`).then(r => r.json());
//       setFees(feesRes);
//       setInstallmentModal(null);
//     } catch (err) {
//       Alert.alert('Error', err.message);
//     }
//   };

//   // ── Render ──
//   if (loading) {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContent}>
//         {/* Header */}
//                <SafeAreaView style={styles.header}>
//           <View style={styles.headerLeft}>

//             <TouchableOpacity
//                               onPress={() => navigation.openDrawer()}
//                               style={{ marginRight: 12, padding: 4,}}
//                             >
//                               <Ionicons name="menu" size={28} color="#0C1A22" />
//                             </TouchableOpacity>
                            
//             <View style={styles.iconBox}>
//               <MaterialIcons name="payment" size={28} color="#fff" />
//             </View>

            
//             <View>
//               <Text style={styles.headerTitle}>Fee Structure</Text>
//               <Text style={styles.headerSub}>{fees.length} structure{fees.length !== 1 ? 's' : ''} configured</Text>
//             </View>
//           </View>
//           <View style={styles.headerRight}>
//             {!isSchoolContext && (
//               <View style={styles.schoolPickerWrapper}>
//                 <Picker
//                   selectedValue={selectedSchool}
//                   onValueChange={(val) => setSelectedSchool(val)}
//                   style={styles.schoolPicker}
//                   dropdownIconColor="#0C1A22"
//                 >
//                   {schools.map((s) => (
//                     <Picker.Item key={s.school_id} label={s.name} value={String(s.school_id)} />
//                   ))}
//                 </Picker>
//               </View>
//             )}
//             {!isSchoolContext && isAdmin && (
//               <TouchableOpacity style={styles.createButton} onPress={() => setModalOpen(true)}>
//                 <MaterialIcons name="add" size={20} color="#fff" />
//                 <Text style={styles.createButtonText}>Create</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         </SafeAreaView>

//         {/* Fee cards - single column */}
//         {fees.length === 0 ? (
//           <View style={styles.emptyState}>
//             <MaterialIcons name="payment" size={48} color="#ccc" />
//             <Text style={styles.emptyTitle}>No fee structures created yet.</Text>
//             <Text style={styles.emptySub}>Create a fee structure to get started.</Text>
//           </View>
//         ) : (
//           <View style={styles.cardsContainer}>
//             {fees.map((fee) => (
//               <View key={fee.fee_id} style={styles.card}>
//                 <View style={styles.cardHeader}>
//                   <Text style={styles.cardClass}>
//                     {fee.class_name}{fee.admission_type ? ` — ${fee.admission_type}` : ' — All'}
//                   </Text>
//                   <View style={styles.cardActions}>
//                     <TouchableOpacity onPress={() => openInstallments(fee)} style={styles.actionIcon}>
//                       <MaterialIcons name="account-balance-wallet" size={22} color="#F5D800" />
//                     </TouchableOpacity>
//                     {isAdmin && (
//                       <>
//                         <TouchableOpacity onPress={() => handleEdit(fee)} style={styles.actionIcon}>
//                           <MaterialIcons name="edit" size={20} color="#5BB8D4" />
//                         </TouchableOpacity>
//                         <TouchableOpacity onPress={() => setDeleteConfirm(fee)} style={styles.actionIcon}>
//                           <MaterialIcons name="delete" size={20} color="#C0381A" />
//                         </TouchableOpacity>
//                       </>
//                     )}
//                   </View>
//                 </View>
//                 <View style={styles.cardBody}>
//                   {fee.fee_types.map((ft) => (
//                     <View key={ft.fee_type_id} style={styles.feeRow}>
//                       <Text style={styles.feeName}>{ft.fee_type_name}</Text>
//                       <Text style={styles.feeAmount}>₹{parseFloat(ft.fee_amount).toLocaleString()}</Text>
//                     </View>
//                   ))}
//                   <View style={styles.divider} />
//                   <View style={styles.totalRow}>
//                     <Text style={styles.totalLabel}>Total</Text>
//                     <Text style={styles.totalAmount}>₹{parseFloat(fee.total_fees).toLocaleString()}</Text>
//                   </View>
//                   {(fee.installment_columns || []).length > 0 && (
//                     <View style={styles.installmentSummary}>
//                       <Text style={styles.installmentLabel}>Installments ({fee.installment_columns.length})</Text>
//                       {fee.installment_columns.map((col, i) => (
//                         <View key={i} style={styles.installmentRow}>
//                           <Text style={styles.installmentCol}>{col.label}</Text>
//                           {col.due_date && (
//                             <Text style={styles.installmentDue}>
//                               Due: {new Date(col.due_date + 'T00:00:00').toLocaleDateString('en-IN')}
//                             </Text>
//                           )}
//                         </View>
//                       ))}
//                     </View>
//                   )}
//                 </View>
//               </View>
//             ))}
//           </View>
//         )}
//       </ScrollView>

//       {/* ─── Create Modal ─── */}
//       <Modal visible={modalOpen} animationType="slide" transparent>
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Create Fee Structure</Text>
//             <ScrollView>
//               <Text style={styles.modalLabel}>Admission Type</Text>
//               <View style={styles.pickerWrapper}>
//                 <Picker
//                   selectedValue={feeAdmissionType}
//                   onValueChange={(val) => setFeeAdmissionType(val)}
//                   style={styles.modalPicker}
//                 >
//                   <Picker.Item label="All" value="all" />
//                   <Picker.Item label="Fresh" value="Fresh" />
//                   <Picker.Item label="Regular" value="Regular" />
//                   <Picker.Item label="Re-Admission" value="Re-Admission" />
//                 </Picker>
//               </View>

//               <Text style={styles.modalLabel}>Select Classes</Text>
//               <View style={styles.chipContainer}>
//                 {classes.map((cls) => {
//                   const hasFees = fees.some(f => f.class_id === cls.class_id);
//                   const isSelected = selectedClasses.includes(cls.class_id);
//                   return (
//                     <TouchableOpacity
//                       key={cls.class_id}
//                       style={[
//                         styles.chip,
//                         isSelected && styles.chipSelected,
//                         hasFees && styles.chipHasFees,
//                       ]}
//                       onPress={() => toggleClass(cls.class_id)}
//                     >
//                       <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
//                         {cls.class_name}{hasFees ? ' ✓' : ''}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//               <View style={styles.chipActions}>
//                 <TouchableOpacity onPress={() => setSelectedClasses(classes.map(c => c.class_id))}>
//                   <Text style={styles.chipActionText}>Select All</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity onPress={() => setSelectedClasses([])}>
//                   <Text style={styles.chipActionText}>Clear</Text>
//                 </TouchableOpacity>
//               </View>

//               <Text style={styles.modalLabel}>Fee Types</Text>
//               {feeTypes.map((ft, idx) => (
//                 <View key={idx} style={styles.feeTypeRow}>
//                   <TextInput
//                     style={[styles.input, styles.feeTypeInput]}
//                     placeholder="Fee Name"
//                     value={ft.fee_type_name}
//                     onChangeText={(text) => updateFeeType(idx, 'fee_type_name', text)}
//                   />
//                   <TextInput
//                     style={[styles.input, styles.feeAmountInput]}
//                     placeholder="Amount"
//                     keyboardType="numeric"
//                     value={ft.fee_amount}
//                     onChangeText={(text) => updateFeeType(idx, 'fee_amount', text)}
//                   />
//                   {feeTypes.length > 1 && (
//                     <TouchableOpacity onPress={() => removeFeeType(idx)} style={styles.removeFeeBtn}>
//                       <MaterialIcons name="remove-circle" size={24} color="#C0381A" />
//                     </TouchableOpacity>
//                   )}
//                 </View>
//               ))}
//               <TouchableOpacity style={styles.addFeeBtn} onPress={addFeeType}>
//                 <MaterialIcons name="add" size={20} color="#5BB8D4" />
//                 <Text style={styles.addFeeText}>Add Fee Type</Text>
//               </TouchableOpacity>

//               <View style={styles.totalFeeRow}>
//                 <Text style={styles.totalFeeLabel}>Total</Text>
//                 <Text style={styles.totalFeeAmount}>₹{totalFees.toLocaleString()}</Text>
//               </View>

//               <View style={styles.modalActions}>
//                 <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalOpen(false)}>
//                   <Text style={styles.cancelBtnText}>Cancel</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.applyBtn} onPress={validateAndConfirm}>
//                   <Text style={styles.applyBtnText}>Apply to {selectedClasses.length} Class(es)</Text>
//                 </TouchableOpacity>
//               </View>
//             </ScrollView>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Installment Modal ─── */}
//       <Modal visible={Boolean(installmentModal)} animationType="slide" transparent>
//         <View style={styles.modalOverlay}>
//           <View style={[styles.modalContent, { maxHeight: '90%' }]}>
//             <Text style={styles.modalTitle}>
//               Installment Matrix — {installmentModal && installmentModal.class_name}
//               {installmentModal?.admission_type ? ` (${installmentModal.admission_type})` : ''}
//             </Text>
//             <Text style={styles.instSub}>Each row total must equal the fee head's total amount.</Text>

//             <ScrollView>
//               {/* Admission Type Tabs (if "All") */}
//               {!installmentModal?.admission_type && (
//                 <View style={styles.tabContainer}>
//                   {ADMISSION_TYPES.map(t => (
//                     <TouchableOpacity
//                       key={t}
//                       style={[styles.tab, instAdmissionType === t && styles.tabActive]}
//                       onPress={() => {
//                         setInstAdmissionType(t);
//                         setInstCopyTo([]);
//                         loadInstallmentForType(installmentModal.fee_id, t);
//                       }}
//                     >
//                       <Text style={[styles.tabText, instAdmissionType === t && styles.tabTextActive]}>{t}</Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}

//               {/* Copy to checkboxes */}
//               {!installmentModal?.admission_type && (
//                 <View style={styles.copyContainer}>
//                   <Text style={styles.copyLabel}>Also apply to:</Text>
//                   {ADMISSION_TYPES.filter(t => t !== instAdmissionType).map(t => (
//                     <View key={t} style={styles.copyCheckbox}>
//                       <Switch
//                         value={instCopyTo.includes(t)}
//                         onValueChange={(val) => {
//                           setInstCopyTo(prev =>
//                             val ? [...prev, t] : prev.filter(x => x !== t)
//                           );
//                         }}
//                         trackColor={{ false: '#ddd', true: '#F5D800' }}
//                         thumbColor={instCopyTo.includes(t) ? '#C9A800' : '#f4f3f4'}
//                       />
//                       <Text style={styles.copyCheckboxLabel}>{t}</Text>
//                     </View>
//                   ))}
//                 </View>
//               )}

//               {/* Column management */}
//               <View style={styles.instColumnsHeader}>
//                 <Text style={styles.instColumnsLabel}>Installment Columns:</Text>
//                 {isAdmin && (
//                   <TouchableOpacity onPress={addInstColumn} style={styles.addColBtn}>
//                     <MaterialIcons name="add" size={18} color="#5BB8D4" />
//                     <Text style={styles.addColText}>Add Column</Text>
//                   </TouchableOpacity>
//                 )}
//               </View>
//               <View style={styles.instColumnsList}>
//                 {instColumns.map((col, colIdx) => (
//                   <View key={colIdx} style={styles.instColItem}>
//                     <TextInput
//                       style={styles.instColInput}
//                       placeholder="Label"
//                       value={col.label}
//                       onChangeText={(text) => isAdmin && updateInstColumn(colIdx, 'label', text)}
//                       editable={isAdmin}
//                     />
//                     <TextInput
//                       style={styles.instDateInput}
//                       placeholder="Due date"
//                       value={col.due_date}
//                       onChangeText={(text) => isAdmin && updateInstColumn(colIdx, 'due_date', text)}
//                       editable={isAdmin}
//                     />
//                     {isAdmin && instColumns.length > 1 && (
//                       <TouchableOpacity onPress={() => removeInstColumn(colIdx)} style={styles.removeColBtn}>
//                         <MaterialIcons name="remove-circle" size={20} color="#C0381A" />
//                       </TouchableOpacity>
//                     )}
//                   </View>
//                 ))}
//               </View>

//               {/* Matrix Table */}
//               <View style={styles.tableContainer}>
//                 <View style={styles.tableHeader}>
//                   <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 2 }]}>Fee Head</Text>
//                   {instColumns.map((col, idx) => (
//                     <Text key={idx} style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>
//                       {col.label || `Col ${idx + 1}`}
//                     </Text>
//                   ))}
//                   <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Total</Text>
//                 </View>
//                 {(installmentModal?.fee_types || []).map((ft) => {
//                   const rowTotal = instRowTotals[ft.fee_type_id] || 0;
//                   const expected = parseFloat(ft.fee_amount || 0);
//                   const rowOk = Math.abs(rowTotal - expected) < 0.01;
//                   return (
//                     <View key={ft.fee_type_id} style={styles.tableRow}>
//                       <Text style={[styles.tableCell, { flex: 2 }]}>{ft.fee_type_name}</Text>
//                       {instColumns.map((_, colIdx) => (
//                         <TextInput
//                           key={colIdx}
//                           style={[styles.tableCell, styles.tableInput, { flex: 1 }]}
//                           keyboardType="numeric"
//                           value={getCellAmount(colIdx, ft.fee_type_id)}
//                           onChangeText={(text) => isAdmin && updateInstCell(colIdx, ft.fee_type_id, text)}
//                           editable={isAdmin}
//                         />
//                       ))}
//                       <Text style={[styles.tableCell, { flex: 1, fontWeight: '700', color: rowOk ? '#2E7D60' : '#C0381A' }]}>
//                         ₹{rowTotal.toLocaleString()}
//                         {!rowOk && (
//                           <Text style={styles.rowError}>(need ₹{expected.toLocaleString()})</Text>
//                         )}
//                       </Text>
//                     </View>
//                   );
//                 })}
//                 {/* Totals row */}
//                 <View style={[styles.tableRow, styles.tableFooter]}>
//                   <Text style={[styles.tableCell, { flex: 2, fontWeight: '700' }]}>Total</Text>
//                   {instColTotals.map((colTotal, idx) => (
//                     <Text key={idx} style={[styles.tableCell, { flex: 1, fontWeight: '700' }]}>
//                       ₹{colTotal.toLocaleString()}
//                     </Text>
//                   ))}
//                   <Text style={[styles.tableCell, { flex: 1, fontWeight: '800' }]}>
//                     ₹{instGrandTotal.toLocaleString()}
//                   </Text>
//                 </View>
//               </View>

//               <View style={styles.modalActions}>
//                 <TouchableOpacity style={styles.cancelBtn} onPress={() => setInstallmentModal(null)}>
//                   <Text style={styles.cancelBtnText}>{isAdmin ? 'Cancel' : 'Close'}</Text>
//                 </TouchableOpacity>
//                 {isAdmin && (
//                   <TouchableOpacity style={styles.applyBtn} onPress={handleSaveInstallmentMatrix}>
//                     <Text style={styles.applyBtnText}>Save Matrix</Text>
//                   </TouchableOpacity>
//                 )}
//               </View>
//             </ScrollView>
//           </View>
//         </View>
//       </Modal>

//       {/* Delete Confirmation Modal */}
//       <Modal visible={Boolean(deleteConfirm)} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Text style={styles.confirmTitle}>Confirm Deletion</Text>
//             <Text style={styles.confirmText}>
//               Are you sure you want to delete the fee structure for {deleteConfirm && deleteConfirm.class_name}?
//               This action cannot be undone.
//             </Text>
//             <View style={styles.confirmActions}>
//               <TouchableOpacity style={styles.confirmCancel} onPress={() => setDeleteConfirm(null)}>
//                 <Text style={styles.confirmCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.confirmDelete} onPress={() => handleDelete(deleteConfirm?.fee_id)}>
//                 <Text style={styles.confirmDeleteText}>Delete</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* Apply Confirmation Modal */}
//       <Modal visible={applyConfirm} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Text style={styles.confirmTitle}>Confirm Fee Structure</Text>
//             <Text style={styles.confirmText}>
//               Are you sure you want to apply this fee structure (₹{totalFees.toLocaleString()}) to {selectedClasses.length} class(es)?
//               This will overwrite any existing fee structure for the selected classes.
//             </Text>
//             <View style={styles.confirmActions}>
//               <TouchableOpacity style={styles.confirmCancel} onPress={() => setApplyConfirm(false)}>
//                 <Text style={styles.confirmCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.applyBtn} onPress={handleSubmit}>
//                 <Text style={styles.applyBtnText}>Confirm & Apply</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// }

// // ─── Styles ───
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#f4f7fb' },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   scrollContent: { padding: 16, paddingBottom: 40 },

//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     flexWrap: 'wrap',
//     marginBottom: 16,
//   },
//   headerLeft: { flexDirection: 'row', alignItems: 'center' },
//   iconBox: {
//     width: 46,
//     height: 46,
//     borderRadius: 13,
//     backgroundColor: '#0C1A22',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//     borderWidth: 1.5,
//     borderColor: 'rgba(245,216,0,0.4)',
//   },
//   headerTitle: { fontSize: 20, fontWeight: '800', color: '#0C1A22' },
//   headerSub: { fontSize: 12, color: '#6b7280' },
//   headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
//   schoolPickerWrapper: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     overflow: 'hidden',
//     minWidth: 160,
//   },
//    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
//   schoolPickerWrapper: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     overflow: 'hidden',
//     minWidth: 160,
//   },
//   schoolPicker: { height: 50, width: 250, color:"#000" },
//   createButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#0C1A22',
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//     borderRadius: 10,
//     marginLeft: 8,
//   },
//   createButtonText: { color: '#fff', fontWeight: '700', marginLeft: 4 },

//   emptyState: { alignItems: 'center', paddingVertical: 60 },
//   emptyTitle: { fontSize: 16, fontWeight: '700', color: '#0C1A22', marginTop: 12 },
//   emptySub: { fontSize: 14, color: '#6b7280' },

//   // ── Single-column card layout ──
//   cardsContainer: {
//     flexDirection: 'column',
//     width: '100%',
//   },
//   card: {
//     width: '100%',
//     backgroundColor: '#fff',
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//     marginBottom: 16,
//     overflow: 'hidden',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 2,
//   },
//   cardHeader: {
//     backgroundColor: '#0C1A22',
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   cardClass: {
//     color: '#fff',
//     fontWeight: '700',
//     fontSize: 16, // increased size
//     flex: 1,
//     flexShrink: 1,
//     flexWrap: 'wrap',
//   },
//   cardActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
//   actionIcon: { padding: 4 },
//   cardBody: { padding: 16 },
//   feeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
//   feeName: { fontSize: 14, color: '#1B3A50' },
//   feeAmount: { fontSize: 14, fontWeight: '600', color: '#0C1A22' },
//   divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 10 },
//   totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
//   totalLabel: { fontWeight: '700', color: '#0C1A22' },
//   totalAmount: { fontWeight: '700', color: '#2E7D60' },
//   installmentSummary: {
//     backgroundColor: 'rgba(91,184,212,0.06)',
//     borderRadius: 8,
//     padding: 10,
//     marginTop: 10,
//   },
//   installmentLabel: { fontSize: 12, fontWeight: '700', color: '#3A95AF', textTransform: 'uppercase', marginBottom: 4 },
//   installmentRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
//   installmentCol: { fontSize: 13, color: '#1B3A50' },
//   installmentDue: { fontSize: 12, color: '#6b7280' },

//   // Modals (unchanged)
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 16,
//   },
//   modalContent: {
//     backgroundColor: '#fff',
//     borderRadius: 16,
//     padding: 20,
//     width: '100%',
//     maxWidth: 500,
//     maxHeight: '90%',
//   },
//   modalTitle: { fontSize: 20, fontWeight: '800', color: '#0C1A22', marginBottom: 4 },
//   modalLabel: { fontWeight: '600', color: '#1B3A50', marginTop: 12, marginBottom: 6 },
//   pickerWrapper: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     overflow: 'hidden',
//     marginBottom: 8,
//   },
//   modalPicker: { height: 49 },
//   chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 6 },
//   chip: {
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//     backgroundColor: 'transparent',

//   },
//   chipSelected: { backgroundColor: '#1B3A50', borderColor: '#1B3A50' },
//   chipHasFees: { borderColor: '#2E7D60' },
//   chipText: { color: '#0C1A22', fontWeight: '600' },
//   chipTextSelected: { color: '#fff' },
//   chipActions: { flexDirection: 'row', gap: 16, marginVertical: 6 },
//   chipActionText: { color: '#5BB8D4', fontWeight: '600' },
//   feeTypeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
//   input: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     fontSize: 14,
//     backgroundColor: '#fff',
//   },
//   feeTypeInput: { flex: 2 },
//   feeAmountInput: { flex: 1 },
//   removeFeeBtn: { padding: 4 },
//   addFeeBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
//   addFeeText: { color: '#5BB8D4', fontWeight: '600', marginLeft: 4 },
//   totalFeeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
//   totalFeeLabel: { fontWeight: '700', color: '#0C1A22' },
//   totalFeeAmount: { fontWeight: '700', color: '#2E7D60' },
//   modalActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20, gap: 12 },
//   cancelBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, backgroundColor: '#f0f0f0' },
//   cancelBtnText: { color: '#0C1A22', fontWeight: '600' },
//   applyBtn: {
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 10,
//     backgroundColor: '#0C1A22',
//   },
//   applyBtnText: { color: '#fff', fontWeight: '700' },

//   // Installment specific
//   instSub: { fontSize: 13, color: '#6b7280', marginBottom: 8 },
//   tabContainer: { flexDirection: 'row', marginVertical: 8 },
//   tab: { paddingVertical: 8, paddingHorizontal: 16, borderBottomWidth: 2, borderBottomColor: 'transparent' },
//   tabActive: { borderBottomColor: '#F5D800' },
//   tabText: { fontWeight: '600', color: '#6b7280' },
//   tabTextActive: { color: '#0C1A22' },
//   copyContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     alignItems: 'center',
//     backgroundColor: 'rgba(245,216,0,0.06)',
//     padding: 12,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: 'rgba(201,168,0,0.2)',
//     marginVertical: 8,
//   },
//   copyLabel: { fontWeight: '600', color: '#7A6400', marginRight: 8 },
//   copyCheckbox: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
//   copyCheckboxLabel: { marginLeft: 4 },
//   instColumnsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 },
//   instColumnsLabel: { fontWeight: '600', color: '#1B3A50' },
//   addColBtn: { flexDirection: 'row', alignItems: 'center' },
//   addColText: { color: '#5BB8D4', fontWeight: '600', marginLeft: 4 },
//   instColumnsList: { marginBottom: 8 },
//   instColItem: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
//   instColInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 4, flex: 1 },
//   instDateInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 4, flex: 1.5 },
//   removeColBtn: { padding: 2 },
//   tableContainer: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, overflow: 'hidden', marginVertical: 8 },
//   tableHeader: { flexDirection: 'row', backgroundColor: '#F0F7FA', paddingVertical: 8, paddingHorizontal: 6 },
//   tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
//   tableFooter: { backgroundColor: '#F8FAFC', borderTopWidth: 2 },
//   tableCell: { fontSize: 13, paddingHorizontal: 4, textAlign: 'right' },
//   tableHeaderCell: { fontWeight: '700', color: '#1B3A50' },
//   tableInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 4, padding: 4, minWidth: 60 },
//   rowError: { fontSize: 10, color: '#C0381A' },

//   // Confirm modal
//   confirmModal: {
//     backgroundColor: '#fff',
//     borderRadius: 16,
//     padding: 24,
//     width: '90%',
//     maxWidth: 400,
//   },
//   confirmTitle: { fontSize: 18, fontWeight: '700', color: '#0C1A22', marginBottom: 8 },
//   confirmText: { fontSize: 14, color: '#4b5563', marginBottom: 20 },
//   confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
//   confirmCancel: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#f0f0f0' },
//   confirmCancelText: { fontWeight: '600', color: '#0C1A22' },
//   confirmDelete: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#C0381A' },
//   confirmDeleteText: { fontWeight: '600', color: '#fff' },
// });



// =========================/new Test updated code /======



// screens/FeeStructureScreen.js
import React, { useState, useEffect, useMemo, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { MaterialIcons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { API_URL } from '@env';
import { AuthContext } from '../context/AuthContext';
import {SafeAreaView} from "react-native-safe-area-context"
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const ADMISSION_TYPES = ['Fresh', 'Regular', 'Re-Admission'];

export default function FeeStructureScreen({navigation}) {
  const { userData } = useContext(AuthContext);
  const route = useRoute();
  const urlSchoolId = route.params?.schoolId || null;
  const isSchoolContext = Boolean(urlSchoolId);
  const isAdmin = userData?.role === 'ADMIN';

  // ── State ──
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(urlSchoolId || '');
  const [fees, setFees] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [feeTypes, setFeeTypes] = useState([{ fee_type_name: 'Incidental Fee', fee_amount: '' }]);
  const [feeAdmissionType, setFeeAdmissionType] = useState('all');
  const [applyConfirm, setApplyConfirm] = useState(false);

  // Delete confirm
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Installment matrix
  const [installmentModal, setInstallmentModal] = useState(null);
  const [instColumns, setInstColumns] = useState([]);
  const [instCells, setInstCells] = useState({});
  const [instAdmissionType, setInstAdmissionType] = useState('Fresh');
  const [instCopyTo, setInstCopyTo] = useState([]);

  // ── Fetch schools ──
  useEffect(() => {
    if (isSchoolContext) {
      setSelectedSchool(urlSchoolId);
      setLoading(false);
      return;
    }
    fetch(`${API_URL}/schools`)
      .then(res => res.json())
      .then(data => {
        const schoolsData = Array.isArray(data) ? data : (data?.data || []);
        setSchools(schoolsData);
        if (!selectedSchool && schoolsData.length) setSelectedSchool(String(schoolsData[0].school_id));
      })
      .catch((error) => {
        console.error("Error fetching schools:", error);
        alert("Error fetching schools. Check console for details.");
      })
      .finally(() => setLoading(false));
  }, []);

  // ── Fetch fees & classes ──
  useEffect(() => {
    if (!selectedSchool) return;
    setLoading(true);
    Promise.all([
      fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`).then(r => r.json()),
      fetch(`${API_URL}/classes?school_id=${selectedSchool}`).then(r => r.json()),
    ])
      .then(([feesData, classesData]) => {
        setFees(feesData);
        setClasses(classesData);
      })
      .catch((error) => {
        console.error("Error fetching fees:", error);
        alert("Error fetching fees. Check console for details.");
      })
      .finally(() => setLoading(false));
  }, [selectedSchool]);

  // ── Helpers ──
  const toggleClass = (classId) => {
    setSelectedClasses(prev => {
      const newSelection = prev.includes(classId)
        ? prev.filter(id => id !== classId)
        : [...prev, classId];
      if (newSelection.length === 1) {
        const existing = fees.find(f => f.class_id === newSelection[0]);
        if (existing && existing.fee_types.length > 0) {
          setFeeTypes(existing.fee_types.map(ft => ({
            fee_type_name: ft.fee_type_name,
            fee_amount: String(ft.fee_amount),
          })));
        }
      }
      return newSelection;
    });
  };

  const addFeeType = () => setFeeTypes(prev => [...prev, { fee_type_name: '', fee_amount: '' }]);
  const removeFeeType = (idx) => setFeeTypes(prev => prev.filter((_, i) => i !== idx));
  const updateFeeType = (idx, field, value) => {
    setFeeTypes(prev => prev.map((ft, i) => i === idx ? { ...ft, [field]: value } : ft));
  };

  const totalFees = feeTypes.reduce((sum, ft) => sum + parseFloat(ft.fee_amount || 0), 0);

  const validateAndConfirm = () => {
    if (!selectedClasses.length) {
      Alert.alert('Please select at least one class.');
      return;
    }
    if (feeTypes.some(ft => !ft.fee_type_name.trim())) {
      Alert.alert('All fee types must have a name.');
      return;
    }
    if (feeTypes.some(ft => ft.fee_amount === '' || ft.fee_amount === null || parseFloat(ft.fee_amount) < 0)) {
      Alert.alert('All fee amounts must be 0 or greater.');
      return;
    }
    setApplyConfirm(true);
  };

  const handleSubmit = async () => {
    setApplyConfirm(false);
    try {
      const response = await fetch(`${API_URL}/fee-structure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          class_ids: selectedClasses,
          fee_types: feeTypes,
          admission_type: feeAdmissionType === 'all' ? null : feeAdmissionType,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to create fee structure.');
      Alert.alert('Success', data.message || 'Fee structure saved successfully');
      setModalOpen(false);
      setSelectedClasses([]);
      setFeeTypes([{ fee_type_name: 'Incidental Fee', fee_amount: '' }]);
      setFeeAdmissionType('all');
      const feesRes = await fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`).then(r => r.json());
      setFees(feesRes);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDelete = async (feeId) => {
    setDeleteConfirm(null);
    try {
      const response = await fetch(`${API_URL}/fee-structure/${feeId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete.');
      const feesRes = await fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`).then(r => r.json());
      setFees(feesRes);
      Alert.alert('Success', 'Fee structure deleted successfully');
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleEdit = (fee) => {
    setSelectedClasses([fee.class_id]);
    setFeeTypes(fee.fee_types.map(ft => ({ fee_type_name: ft.fee_type_name, fee_amount: String(ft.fee_amount) })));
    setModalOpen(true);
  };

  // ── Installment functions ──
  const openInstallments = (fee) => {
    const matrixFeeTypes = fee.fee_types || [];
    setInstallmentModal({ fee_id: fee.fee_id, class_name: fee.class_name, fee_types: matrixFeeTypes, admission_type: fee.admission_type });
    const defaultType = fee.admission_type || 'Fresh';
    setInstAdmissionType(defaultType);
    setInstCopyTo([]);
    loadInstallmentForType(fee.fee_id, defaultType);
  };

  const loadInstallmentForType = (feeId, admType) => {
    fetch(`${API_URL}/fee-structure/${feeId}/installments?admission_type=${admType}`)
      .then(r => r.json())
      .then(data => {
        const typedColumns = (data.columns || []).filter(c => c.admission_type === admType);
        const cols = typedColumns.length > 0 ? typedColumns : [];
        const mappedCols = cols.map(c => ({
          label: c.label,
          due_date: c.due_date ? c.due_date.slice(0, 10) : '',
        }));
        setInstColumns(mappedCols.length > 0 ? mappedCols : [{ label: 'First', due_date: '' }, { label: 'Second', due_date: '' }]);
        const cellMap = {};
        (data.cells || []).forEach(cell => {
          const colIdx = typedColumns.findIndex(c => c.column_id === cell.column_id);
          if (colIdx >= 0) cellMap[`${colIdx}_${cell.fee_type_id}`] = String(cell.amount);
        });
        setInstCells(cellMap);
      })
      .catch(() => {
        setInstColumns([{ label: 'First', due_date: '' }, { label: 'Second', due_date: '' }]);
        setInstCells({});
      });
  };

  const ordinalLabel = (n) => {
    const words = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
    return words[n - 1] || `${n}th`;
  };

  const addInstColumn = () => {
    setInstColumns(prev => [...prev, { label: ordinalLabel(prev.length + 1), due_date: '' }]);
  };

  const removeInstColumn = (colIdx) => {
    setInstColumns(prev => prev.filter((_, i) => i !== colIdx));
    setInstCells(prev => {
      const next = {};
      Object.entries(prev).forEach(([key, val]) => {
        const [ci, ftId] = key.split('_');
        const c = parseInt(ci);
        if (c === colIdx) return;
        const newC = c > colIdx ? c - 1 : c;
        next[`${newC}_${ftId}`] = val;
      });
      return next;
    });
  };

  const updateInstColumn = (colIdx, field, value) => {
    setInstColumns(prev => prev.map((col, i) => i === colIdx ? { ...col, [field]: value } : col));
  };

  const updateInstCell = (colIdx, feeTypeId, value) => {
    setInstCells(prev => ({ ...prev, [`${colIdx}_${feeTypeId}`]: value }));
  };

  const getCellAmount = (colIdx, feeTypeId) => {
    const v = instCells[`${colIdx}_${feeTypeId}`];
    return v !== undefined ? v : '';
  };

  const instColTotals = useMemo(() => {
    return instColumns.map((_, colIdx) =>
      (installmentModal?.fee_types || []).reduce((sum, ft) => {
        return sum + parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
      }, 0)
    );
  }, [instColumns, instCells, installmentModal]);

  const instRowTotals = useMemo(() => {
    if (!installmentModal) return {};
    const totals = {};
    (installmentModal.fee_types || []).forEach(ft => {
      totals[ft.fee_type_id] = instColumns.reduce((sum, _, colIdx) => {
        return sum + parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
      }, 0);
    });
    return totals;
  }, [instColumns, instCells, installmentModal]);

  const instGrandTotal = instColTotals.reduce((s, t) => s + t, 0);

  const handleSaveInstallmentMatrix = async () => {
    if (instColumns.length === 0) {
      Alert.alert('Add at least one installment column.');
      return;
    }
    if (instColumns.some(c => !c.label.trim())) {
      Alert.alert('All installment columns must have a label.');
      return;
    }

    const feeTypes = installmentModal?.fee_types || [];
    for (const ft of feeTypes) {
      const rowTotal = instRowTotals[ft.fee_type_id] || 0;
      const expected = parseFloat(ft.fee_amount || 0);
      if (Math.abs(rowTotal - expected) > 0.01) {
        Alert.alert(
          `Row total for "${ft.fee_type_name}" must equal ₹${expected.toLocaleString()} (currently ₹${rowTotal.toLocaleString()}).`
        );
        return;
      }
    }

    const columns = instColumns.map((col, idx) => ({
      label: col.label,
      due_date: col.due_date || null,
      sort_order: idx,
    }));

    const cells = [];
    feeTypes.forEach(ft => {
      instColumns.forEach((_, colIdx) => {
        const amt = parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
        cells.push({ column_index: colIdx, fee_type_id: ft.fee_type_id, amount: amt });
      });
    });

    try {
      const response = await fetch(`${API_URL}/fee-structure/${installmentModal.fee_id}/installments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columns, cells, admission_type: instAdmissionType, copy_to: instCopyTo }),
      });
      if (!response.ok) throw new Error('Failed to save.');
      Alert.alert('Success', `Installment matrix saved for ${[instAdmissionType, ...instCopyTo].join(', ')}.`);
      setInstCopyTo([]);
      const feesRes = await fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`).then(r => r.json());
      setFees(feesRes);
      setInstallmentModal(null);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  // ── Render ──
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#5BB8D4" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
               <SafeAreaView style={styles.header}>
          <View style={styles.headerLeft}>

            <TouchableOpacity
                              onPress={() => navigation.openDrawer()}
                              style={{ marginRight: 12, padding: 4,}}
                            >
                              <Ionicons name="menu" size={28} color="#0C1A22" />
                            </TouchableOpacity>
                            
            <View style={styles.iconBox}>
              <MaterialIcons name="payment" size={28} color="#fff" />
            </View>

            
            <View>
              <Text style={styles.headerTitle}>Fee Structure</Text>
              <Text style={styles.headerSub}>{fees.length} structure{fees.length !== 1 ? 's' : ''} configured</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            {!isSchoolContext && (
              <View style={styles.schoolPickerWrapper}>
                <Picker
                  selectedValue={selectedSchool}
                  onValueChange={(val) => setSelectedSchool(val)}
                  style={styles.schoolPicker}
                  dropdownIconColor="#0C1A22"
                >
                  {(Array.isArray(schools) ? schools : []).map((s) => (
                    <Picker.Item key={s.school_id} label={s.name} value={String(s.school_id)} />
                  ))}
                </Picker>
              </View>
            )}
            {!isSchoolContext && isAdmin && (
              <TouchableOpacity style={styles.createButton} onPress={() => setModalOpen(true)}>
                <MaterialIcons name="add" size={20} color="#fff" />
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            )}
          </View>
        </SafeAreaView>

        {/* Fee cards - single column */}
        {fees.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="payment" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No fee structures created yet.</Text>
            <Text style={styles.emptySub}>Create a fee structure to get started.</Text>
          </View>
        ) : (
          <View style={styles.cardsContainer}>
            {fees.map((fee) => (
              <View key={fee.fee_id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardClass}>
                    {fee.class_name}{fee.admission_type ? ` — ${fee.admission_type}` : ' — All'}
                  </Text>
                  <View style={styles.cardActions}>
                    <TouchableOpacity onPress={() => openInstallments(fee)} style={styles.actionIcon}>
                      <MaterialIcons name="account-balance-wallet" size={22} color="#F5D800" />
                    </TouchableOpacity>
                    {isAdmin && (
                      <>
                        <TouchableOpacity onPress={() => handleEdit(fee)} style={styles.actionIcon}>
                          <MaterialIcons name="edit" size={20} color="#5BB8D4" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setDeleteConfirm(fee)} style={styles.actionIcon}>
                          <MaterialIcons name="delete" size={20} color="#C0381A" />
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </View>
                <View style={styles.cardBody}>
                  {fee.fee_types.map((ft) => (
                    <View key={ft.fee_type_id} style={styles.feeRow}>
                      <Text style={styles.feeName}>{ft.fee_type_name}</Text>
                      <Text style={styles.feeAmount}>₹{parseFloat(ft.fee_amount).toLocaleString()}</Text>
                    </View>
                  ))}
                  <View style={styles.divider} />
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalAmount}>₹{parseFloat(fee.total_fees).toLocaleString()}</Text>
                  </View>
                  {(fee.installment_columns || []).length > 0 && (
                    <View style={styles.installmentSummary}>
                      <Text style={styles.installmentLabel}>Installments ({fee.installment_columns.length})</Text>
                      {fee.installment_columns.map((col, i) => (
                        <View key={i} style={styles.installmentRow}>
                          <Text style={styles.installmentCol}>{col.label}</Text>
                          {col.due_date && (
                            <Text style={styles.installmentDue}>
                              Due: {new Date(col.due_date + 'T00:00:00').toLocaleDateString('en-IN')}
                            </Text>
                          )}
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* ─── Create Modal ─── */}
      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create Fee Structure</Text>
            <ScrollView>
              <Text style={styles.modalLabel}>Admission Type</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={feeAdmissionType}
                  onValueChange={(val) => setFeeAdmissionType(val)}
                  style={styles.modalPicker}
                >
                  <Picker.Item label="All" value="all" />
                  <Picker.Item label="Fresh" value="Fresh" />
                  <Picker.Item label="Regular" value="Regular" />
                  <Picker.Item label="Re-Admission" value="Re-Admission" />
                </Picker>
              </View>

              <Text style={styles.modalLabel}>Select Classes</Text>
              <View style={styles.chipContainer}>
                {classes.map((cls) => {
                  const hasFees = fees.some(f => f.class_id === cls.class_id);
                  const isSelected = selectedClasses.includes(cls.class_id);
                  return (
                    <TouchableOpacity
                      key={cls.class_id}
                      style={[
                        styles.chip,
                        isSelected && styles.chipSelected,
                        hasFees && styles.chipHasFees,
                      ]}
                      onPress={() => toggleClass(cls.class_id)}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {cls.class_name}{hasFees ? ' ✓' : ''}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={styles.chipActions}>
                <TouchableOpacity onPress={() => setSelectedClasses(classes.map(c => c.class_id))}>
                  <Text style={styles.chipActionText}>Select All</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSelectedClasses([])}>
                  <Text style={styles.chipActionText}>Clear</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalLabel}>Fee Types</Text>
              {feeTypes.map((ft, idx) => (
                <View key={idx} style={styles.feeTypeRow}>
                  <TextInput
                    style={[styles.input, styles.feeTypeInput]}
                    placeholder="Fee Name"
                    value={ft.fee_type_name}
                    onChangeText={(text) => updateFeeType(idx, 'fee_type_name', text)}
                  />
                  <TextInput
                    style={[styles.input, styles.feeAmountInput]}
                    placeholder="Amount"
                    keyboardType="numeric"
                    value={ft.fee_amount}
                    onChangeText={(text) => updateFeeType(idx, 'fee_amount', text)}
                  />
                  {feeTypes.length > 1 && (
                    <TouchableOpacity onPress={() => removeFeeType(idx)} style={styles.removeFeeBtn}>
                      <MaterialIcons name="remove-circle" size={24} color="#C0381A" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
              <TouchableOpacity style={styles.addFeeBtn} onPress={addFeeType}>
                <MaterialIcons name="add" size={20} color="#5BB8D4" />
                <Text style={styles.addFeeText}>Add Fee Type</Text>
              </TouchableOpacity>

              <View style={styles.totalFeeRow}>
                <Text style={styles.totalFeeLabel}>Total</Text>
                <Text style={styles.totalFeeAmount}>₹{totalFees.toLocaleString()}</Text>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalOpen(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.applyBtn} onPress={validateAndConfirm}>
                  <Text style={styles.applyBtnText}>Apply to {selectedClasses.length} Class(es)</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ─── Installment Modal ─── */}
      <Modal visible={Boolean(installmentModal)} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '90%' }]}>
            <Text style={styles.modalTitle}>
              Installment Matrix — {installmentModal && installmentModal.class_name}
              {installmentModal?.admission_type ? ` (${installmentModal.admission_type})` : ''}
            </Text>
            <Text style={styles.instSub}>Each row total must equal the fee head's total amount.</Text>

            <ScrollView>
              {/* Admission Type Tabs (if "All") */}
              {!installmentModal?.admission_type && (
                <View style={styles.tabContainer}>
                  {ADMISSION_TYPES.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.tab, instAdmissionType === t && styles.tabActive]}
                      onPress={() => {
                        setInstAdmissionType(t);
                        setInstCopyTo([]);
                        loadInstallmentForType(installmentModal.fee_id, t);
                      }}
                    >
                      <Text style={[styles.tabText, instAdmissionType === t && styles.tabTextActive]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Copy to checkboxes */}
              {!installmentModal?.admission_type && (
                <View style={styles.copyContainer}>
                  <Text style={styles.copyLabel}>Also apply to:</Text>
                  {ADMISSION_TYPES.filter(t => t !== instAdmissionType).map(t => (
                    <View key={t} style={styles.copyCheckbox}>
                      <Switch
                        value={instCopyTo.includes(t)}
                        onValueChange={(val) => {
                          setInstCopyTo(prev =>
                            val ? [...prev, t] : prev.filter(x => x !== t)
                          );
                        }}
                        trackColor={{ false: '#ddd', true: '#F5D800' }}
                        thumbColor={instCopyTo.includes(t) ? '#C9A800' : '#f4f3f4'}
                      />
                      <Text style={styles.copyCheckboxLabel}>{t}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Column management */}
              <View style={styles.instColumnsHeader}>
                <Text style={styles.instColumnsLabel}>Installment Columns:</Text>
                {isAdmin && (
                  <TouchableOpacity onPress={addInstColumn} style={styles.addColBtn}>
                    <MaterialIcons name="add" size={18} color="#5BB8D4" />
                    <Text style={styles.addColText}>Add Column</Text>
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.instColumnsList}>
                {instColumns.map((col, colIdx) => (
                  <View key={colIdx} style={styles.instColItem}>
                    <TextInput
                      style={styles.instColInput}
                      placeholder="Label"
                      value={col.label}
                      onChangeText={(text) => isAdmin && updateInstColumn(colIdx, 'label', text)}
                      editable={isAdmin}
                    />
                    <TextInput
                      style={styles.instDateInput}
                      placeholder="Due date"
                      value={col.due_date}
                      onChangeText={(text) => isAdmin && updateInstColumn(colIdx, 'due_date', text)}
                      editable={isAdmin}
                    />
                    {isAdmin && instColumns.length > 1 && (
                      <TouchableOpacity onPress={() => removeInstColumn(colIdx)} style={styles.removeColBtn}>
                        <MaterialIcons name="remove-circle" size={20} color="#C0381A" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>

              {/* Matrix Table */}
              <View style={styles.tableContainer}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 2 }]}>Fee Head</Text>
                  {instColumns.map((col, idx) => (
                    <Text key={idx} style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>
                      {col.label || `Col ${idx + 1}`}
                    </Text>
                  ))}
                  <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Total</Text>
                </View>
                {(installmentModal?.fee_types || []).map((ft) => {
                  const rowTotal = instRowTotals[ft.fee_type_id] || 0;
                  const expected = parseFloat(ft.fee_amount || 0);
                  const rowOk = Math.abs(rowTotal - expected) < 0.01;
                  return (
                    <View key={ft.fee_type_id} style={styles.tableRow}>
                      <Text style={[styles.tableCell, { flex: 2 }]}>{ft.fee_type_name}</Text>
                      {instColumns.map((_, colIdx) => (
                        <TextInput
                          key={colIdx}
                          style={[styles.tableCell, styles.tableInput, { flex: 1 }]}
                          keyboardType="numeric"
                          value={getCellAmount(colIdx, ft.fee_type_id)}
                          onChangeText={(text) => isAdmin && updateInstCell(colIdx, ft.fee_type_id, text)}
                          editable={isAdmin}
                        />
                      ))}
                      <Text style={[styles.tableCell, { flex: 1, fontWeight: '700', color: rowOk ? '#2E7D60' : '#C0381A' }]}>
                        ₹{rowTotal.toLocaleString()}
                        {!rowOk && (
                          <Text style={styles.rowError}>(need ₹{expected.toLocaleString()})</Text>
                        )}
                      </Text>
                    </View>
                  );
                })}
                {/* Totals row */}
                <View style={[styles.tableRow, styles.tableFooter]}>
                  <Text style={[styles.tableCell, { flex: 2, fontWeight: '700' }]}>Total</Text>
                  {instColTotals.map((colTotal, idx) => (
                    <Text key={idx} style={[styles.tableCell, { flex: 1, fontWeight: '700' }]}>
                      ₹{colTotal.toLocaleString()}
                    </Text>
                  ))}
                  <Text style={[styles.tableCell, { flex: 1, fontWeight: '800' }]}>
                    ₹{instGrandTotal.toLocaleString()}
                  </Text>
                </View>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setInstallmentModal(null)}>
                  <Text style={styles.cancelBtnText}>{isAdmin ? 'Cancel' : 'Close'}</Text>
                </TouchableOpacity>
                {isAdmin && (
                  <TouchableOpacity style={styles.applyBtn} onPress={handleSaveInstallmentMatrix}>
                    <Text style={styles.applyBtnText}>Save Matrix</Text>
                  </TouchableOpacity>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal visible={Boolean(deleteConfirm)} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Confirm Deletion</Text>
            <Text style={styles.confirmText}>
              Are you sure you want to delete the fee structure for {deleteConfirm && deleteConfirm.class_name}?
              This action cannot be undone.
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => setDeleteConfirm(null)}>
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmDelete} onPress={() => handleDelete(deleteConfirm?.fee_id)}>
                <Text style={styles.confirmDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Apply Confirmation Modal */}
      <Modal visible={applyConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Confirm Fee Structure</Text>
            <Text style={styles.confirmText}>
              Are you sure you want to apply this fee structure (₹{totalFees.toLocaleString()}) to {selectedClasses.length} class(es)?
              This will overwrite any existing fee structure for the selected classes.
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => setApplyConfirm(false)}>
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.applyBtn} onPress={handleSubmit}>
                <Text style={styles.applyBtnText}>Confirm & Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Styles ───
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 40 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 12,
  },
  headerLeft: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    flexShrink: 1,
    minWidth: 200,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#0C1A22',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(245,216,0,0.4)',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#0C1A22' },
  headerSub: { fontSize: 12, color: '#6b7280' },
  headerRight: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    flex: 1,
    minWidth: 250,
  },
  schoolPickerWrapper: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 120,
    flex: 1,
    maxWidth: 200,
  },
  schoolPicker: { height: 50, width: '100%', color:"#000" },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0C1A22',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginLeft: 8,
  },
  createButtonText: { color: '#fff', fontWeight: '700', marginLeft: 4 },

  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#0C1A22', marginTop: 12 },
  emptySub: { fontSize: 14, color: '#6b7280' },

  // ── Single-column card layout ──
  cardsContainer: {
    flexDirection: 'column',
    width: '100%',
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    backgroundColor: '#0C1A22',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardClass: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16, // increased size
    flex: 1,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionIcon: { padding: 4 },
  cardBody: { padding: 16 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  feeName: { fontSize: 14, color: '#1B3A50' },
  feeAmount: { fontSize: 14, fontWeight: '600', color: '#0C1A22' },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 10 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontWeight: '700', color: '#0C1A22' },
  totalAmount: { fontWeight: '700', color: '#2E7D60' },
  installmentSummary: {
    backgroundColor: 'rgba(91,184,212,0.06)',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  installmentLabel: { fontSize: 12, fontWeight: '700', color: '#3A95AF', textTransform: 'uppercase', marginBottom: 4 },
  installmentRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  installmentCol: { fontSize: 13, color: '#1B3A50' },
  installmentDue: { fontSize: 12, color: '#6b7280' },

  // Modals (unchanged)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#0C1A22', marginBottom: 4 },
  modalLabel: { fontWeight: '600', color: '#1B3A50', marginTop: 12, marginBottom: 6 },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 8,
  },
  modalPicker: { height: 49 },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 6 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: 'transparent',

  },
  chipSelected: { backgroundColor: '#1B3A50', borderColor: '#1B3A50' },
  chipHasFees: { borderColor: '#2E7D60' },
  chipText: { color: '#0C1A22', fontWeight: '600' },
  chipTextSelected: { color: '#fff' },
  chipActions: { flexDirection: 'row', gap: 16, marginVertical: 6 },
  chipActionText: { color: '#5BB8D4', fontWeight: '600' },
  feeTypeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  feeTypeInput: { flex: 2 },
  feeAmountInput: { flex: 1 },
  removeFeeBtn: { padding: 4 },
  addFeeBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  addFeeText: { color: '#5BB8D4', fontWeight: '600', marginLeft: 4 },
  totalFeeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  totalFeeLabel: { fontWeight: '700', color: '#0C1A22' },
  totalFeeAmount: { fontWeight: '700', color: '#2E7D60' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20, gap: 12 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, backgroundColor: '#f0f0f0' },
  cancelBtnText: { color: '#0C1A22', fontWeight: '600' },
  applyBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: '#0C1A22',
  },
  applyBtnText: { color: '#fff', fontWeight: '700' },

  // Installment specific
  instSub: { fontSize: 13, color: '#6b7280', marginBottom: 8 },
  tabContainer: { flexDirection: 'row', marginVertical: 8 },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#F5D800' },
  tabText: { fontWeight: '600', color: '#6b7280' },
  tabTextActive: { color: '#0C1A22' },
  copyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    backgroundColor: 'rgba(245,216,0,0.06)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,168,0,0.2)',
    marginVertical: 8,
  },
  copyLabel: { fontWeight: '600', color: '#7A6400', marginRight: 8 },
  copyCheckbox: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
  copyCheckboxLabel: { marginLeft: 4 },
  instColumnsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 },
  instColumnsLabel: { fontWeight: '600', color: '#1B3A50' },
  addColBtn: { flexDirection: 'row', alignItems: 'center' },
  addColText: { color: '#5BB8D4', fontWeight: '600', marginLeft: 4 },
  instColumnsList: { marginBottom: 8 },
  instColItem: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  instColInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 4, flex: 1 },
  instDateInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 4, flex: 1.5 },
  removeColBtn: { padding: 2 },
  tableContainer: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, overflow: 'hidden', marginVertical: 8 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#F0F7FA', paddingVertical: 8, paddingHorizontal: 6 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  tableFooter: { backgroundColor: '#F8FAFC', borderTopWidth: 2 },
  tableCell: { fontSize: 13, paddingHorizontal: 4, textAlign: 'right' },
  tableHeaderCell: { fontWeight: '700', color: '#1B3A50' },
  tableInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 4, padding: 4, minWidth: 60 },
  rowError: { fontSize: 10, color: '#C0381A' },

  // Confirm modal
  confirmModal: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  confirmTitle: { fontSize: 18, fontWeight: '700', color: '#0C1A22', marginBottom: 8 },
  confirmText: { fontSize: 14, color: '#4b5563', marginBottom: 20 },
  confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  confirmCancel: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#f0f0f0' },
  confirmCancelText: { fontWeight: '600', color: '#0C1A22' },
  confirmDelete: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#C0381A' },
  confirmDeleteText: { fontWeight: '600', color: '#fff' },
});




