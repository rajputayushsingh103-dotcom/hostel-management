// src/App.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { MissedAttendanceManager } from './components/MissedAttendanceManager';
import { LoginPage } from './components/LoginPage';
import { HomeLeaveSection } from './components/HomeLeaveSection';
import { MessMenuSection } from './components/MessMenuSection';
import { RoomOccupancySection } from './components/RoomOccupancySection';
import { ComplaintsSection } from './components/ComplaintsSection';
import { AttendanceSection } from './components/AttendanceSection';
import { BunkAlertSection } from './components/BunkAlertSection';
import { AlertsSection } from './components/AlertsSection';
import { MediaModal } from './components/MediaModal';
import { YearGroupsSection } from './components/YearGroupsSection';
import { StudentManager } from './components/StudentManager';
import { GuardTerminal } from './components/GuardTerminal';
import { hostelDB } from './data/hostelDB';
import {
  INITIAL_MESS_MENU,
  INITIAL_ROOMS,
  INITIAL_COMPLAINTS,
  INITIAL_ATTENDANCE_SUMMARIES,
  INITIAL_ALERTS,
  INITIAL_LEAVE_PASSES,
  DEFAULT_ATTENDANCE_TIMING,
  DEFAULT_OUTING_RULES,
  INITIAL_YEAR_GROUP_MESSAGES
} from './data/mockData';
import {
  UserAuthSession,
  Role,
  DayMessMenu,
  Room,
  Complaint,
  StudentAttendanceSummary,
  AlertNotice,
  ComplaintMedia,
  ComplaintStatus,
  RoomOccupant,
  HomeLeavePass,
  LeaveStatus,
  AttendanceTimingConfig,
  YearGroupMessage,
  OutingRulesConfig,
  BlockName,
  GymMemberRecord
} from './types';

export default function App() {
  const [userSession, setUserSession] = useState<UserAuthSession | null>(() => {
    const saved = localStorage.getItem('hostel_user_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // 🟢 THEME ENGINE: Sync with HTML <html> tag for Pure Day/Night transition
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem('hostel_theme_mode');
    return savedTheme ? savedTheme === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('hostel_theme_mode', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const VALID_TABS = [
    'leave',
    'mess',
    'attendance',
    'groups',
    'rooms',
    'bunk',
    'complaints',
    'alerts',
    'students'
  ];

  const getTabFromHash = () => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.replace('#', '').trim();
      if (VALID_TABS.includes(hash)) {
        return hash;
      }
    }
    return 'leave';
  };

  const [activeTab, setActiveTab] = useState<string>(() => getTabFromHash());
  const activeTabRef = useRef<string>(activeTab);
  const [canGoBack, setCanGoBack] = useState<boolean>(false);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  const handleTabChange = (newTab: string) => {
    if (newTab === activeTabRef.current) return;

    try {
      window.history.pushState({ tab: newTab }, '', `#${newTab}`);
      setCanGoBack(true);
    } catch (e) {
      console.warn('History pushState error:', e);
    }
    activeTabRef.current = newTab;
    setActiveTab(newTab);
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      handleTabChange('leave');
    }
  };

  useEffect(() => {
    const currentTab = getTabFromHash();
    try {
      window.history.replaceState({ tab: currentTab }, '', `#${currentTab}`);
    } catch (e) {
      console.warn('History replaceState error:', e);
    }

    const handlePopState = (event: PopStateEvent) => {
      let targetTab = 'leave';
      if (event.state && typeof event.state.tab === 'string' && VALID_TABS.includes(event.state.tab)) {
        targetTab = event.state.tab;
      } else {
        targetTab = getTabFromHash();
      }

      activeTabRef.current = targetTab;
      setActiveTab(targetTab);
    };

    const handleHashChange = () => {
      const hashTab = getTabFromHash();
      if (hashTab !== activeTabRef.current) {
        activeTabRef.current = hashTab;
        setActiveTab(hashTab);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const [menuList, setMenuList] = useState<DayMessMenu[]>(() => {
    const saved = localStorage.getItem('hostel_menu');
    return saved ? JSON.parse(saved) : INITIAL_MESS_MENU;
  });

  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem('hostel_rooms');
    return saved ? JSON.parse(saved) : INITIAL_ROOMS;
  });

  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    const saved = localStorage.getItem('hostel_complaints');
    return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
  });

  const [attendanceSummaries, setAttendanceSummaries] = useState<StudentAttendanceSummary[]>(() => {
    const saved = localStorage.getItem('hostel_attendance');
    return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE_SUMMARIES;
  });

  const [alerts, setAlerts] = useState<AlertNotice[]>(() => {
    const saved = localStorage.getItem('hostel_alerts');
    return saved ? JSON.parse(saved) : INITIAL_ALERTS;
  });

  const [leavePasses, setLeavePasses] = useState<HomeLeavePass[]>(() => {
    const saved = localStorage.getItem('hostel_leave_passes');
    return saved ? JSON.parse(saved) : INITIAL_LEAVE_PASSES;
  });

  const [timingConfig, setTimingConfig] = useState<AttendanceTimingConfig>(() => {
    const saved = localStorage.getItem('hostel_timing_config');
    return saved ? JSON.parse(saved) : DEFAULT_ATTENDANCE_TIMING;
  });

  const [yearGroupMessages, setYearGroupMessages] = useState<YearGroupMessage[]>(() => {
    const saved = localStorage.getItem('hostel_year_group_messages');
    return saved ? JSON.parse(saved) : INITIAL_YEAR_GROUP_MESSAGES;
  });

  const [outingRules, setOutingRules] = useState<OutingRulesConfig>(() => {
    const saved = localStorage.getItem('hostel_outing_rules');
    return saved ? JSON.parse(saved) : DEFAULT_OUTING_RULES;
  });

  const [gymMembers, setGymMembers] = useState<GymMemberRecord[]>(() => {
    const saved = localStorage.getItem('hostel_gym_members');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'gym-1',
            studentName: 'Aayush Singh',
            rollNo: '2024CS101',
            roomNumber: 'Tagore-101',
            block: 'Tagore',
            year: 3,
            gymShift: '05:00 PM - 07:00 PM',
            assignedBy: 'Chief Warden Office',
            validUntil: '2026-12-31'
          }
        ];
  });

  const [isRoomDirectoryVisibleToStudents, setIsRoomDirectoryVisibleToStudents] = useState<boolean>(() => {
    const saved = localStorage.getItem('hostel_room_directory_visible');
    return saved ? JSON.parse(saved) : false;
  });

  const [activeMedia, setActiveMedia] = useState<ComplaintMedia | null>(null);

  // 🟢 Realtime Gym Roster Sync
  useEffect(() => {
    const unsubscribe = hostelDB.subscribeToGymMembers((cloudGym) => {
      if (cloudGym) {
        setGymMembers(cloudGym);
        localStorage.setItem('hostel_gym_members', JSON.stringify(cloudGym));
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('hostel_gym_members', JSON.stringify(gymMembers));
  }, [gymMembers]);

  // 🟢 Helper: Format any Date in Asia/Kolkata YYYY-MM-DD
  const getISTDateStr = (dateObj: Date = new Date()): string => {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const parts = formatter.formatToParts(dateObj);
    const map: Record<string, string> = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    return `${map.year}-${map.month}-${map.day}`;
  };

  // 🟢 Auto-Expire Gate Passes if scheduled departure date has passed without exiting
  const checkAndExpirePasses = (passes: HomeLeavePass[]): { updated: HomeLeavePass[]; expiredIds: string[] } => {
    const todayStr = getISTDateStr(new Date());

    const expiredIds: string[] = [];
    const updated = passes.map((p) => {
      // Agar pass Approved ya Applied tha aur student scheduled departure date par bahar nahi gaya
      if ((p.status === 'Approved' || p.status === 'Applied') && !p.isGymPass) {
        const match = p.departureDate?.match(/\d{4}-\d{2}-\d{2}/);
        let depDateOnly = match ? match[0] : '';
        if (!depDateOnly && p.createdAt) {
          const parsed = new Date(p.createdAt);
          if (!isNaN(parsed.getTime())) {
            depDateOnly = getISTDateStr(parsed);
          }
        }
        if (depDateOnly && depDateOnly < todayStr) {
          expiredIds.push(p.id);
          return {
            ...p,
            status: 'Expired' as LeaveStatus
          };
        }
      }
      return p;
    });

    return { updated, expiredIds };
  };

  const getUnsyncedPasses = (): HomeLeavePass[] => {
    try {
      const raw = localStorage.getItem('hostel_unsynced_passes');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const saveUnsyncedPass = (pass: HomeLeavePass) => {
    try {
      const current = getUnsyncedPasses().filter((p) => p.id !== pass.id);
      localStorage.setItem('hostel_unsynced_passes', JSON.stringify([pass, ...current]));
    } catch {}
  };

  const removeUnsyncedPass = (passId: string) => {
    try {
      const current = getUnsyncedPasses().filter((p) => p.id !== passId);
      localStorage.setItem('hostel_unsynced_passes', JSON.stringify(current));
    } catch {}
  };

  // 🟢 1. Realtime Cloud Passes Sync + Local Unsynced Merge
  useEffect(() => {
    const unsubscribe = hostelDB.subscribeToPasses((cloudPasses) => {
      if (cloudPasses) {
        const cloudIds = new Set(cloudPasses.map((p) => p.id));
        const unsynced = getUnsyncedPasses();

        // Remove from unsynced queue if already present in cloud
        const remainingUnsynced = unsynced.filter((u) => !cloudIds.has(u.id));
        if (remainingUnsynced.length !== unsynced.length) {
          localStorage.setItem('hostel_unsynced_passes', JSON.stringify(remainingUnsynced));
        }

        // Retry syncing any pending local passes to cloud
        remainingUnsynced.forEach((u) => {
          hostelDB.savePassToCloud(u).then((ok) => {
            if (ok) removeUnsyncedPass(u.id);
          });
        });

        const baseList = cloudPasses.length > 0 ? cloudPasses : INITIAL_LEAVE_PASSES;
        const merged = [...remainingUnsynced, ...baseList.filter((p) => !remainingUnsynced.some((u) => u.id === p.id))];

        // Sort newest first (NaN-safe)
        merged.sort((a, b) => {
          const tB = new Date(b.createdAt || 0).getTime() || 0;
          const tA = new Date(a.createdAt || 0).getTime() || 0;
          return tB - tA;
        });

        const { updated, expiredIds } = checkAndExpirePasses(merged);
        setLeavePasses(updated);
        localStorage.setItem('hostel_leave_passes', JSON.stringify(updated));

        // Persist expired status in Firestore Cloud DB
        if (expiredIds.length > 0) {
          expiredIds.forEach((id) => {
            hostelDB.updatePassStatusInCloud(id, 'Expired');
          });
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // 🟢 Cross-Tab Instant Sync (for multi-tab Student <-> Warden testing on same browser)
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === 'hostel_leave_passes' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setLeavePasses(parsed);
        } catch {}
      }
      if (e.key === 'hostel_gym_members' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setGymMembers(parsed);
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Periodic automatic expiry check (e.g. at midnight or day rollover)
  useEffect(() => {
    const interval = setInterval(() => {
      setLeavePasses((prev) => {
        const { updated, expiredIds } = checkAndExpirePasses(prev);
        if (expiredIds.length > 0) {
          expiredIds.forEach((id) => {
            hostelDB.updatePassStatusInCloud(id, 'Expired');
          });
          localStorage.setItem('hostel_leave_passes', JSON.stringify(updated));
          return updated;
        }
        return prev;
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // 🟢 2. 🛏️ Realtime Cloud Rooms Sync
  useEffect(() => {
    const unsubscribe = hostelDB.subscribeToRooms((cloudRooms) => {
      if (cloudRooms && cloudRooms.length > 0) {
        setRooms(cloudRooms);
        localStorage.setItem('hostel_rooms', JSON.stringify(cloudRooms));
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (userSession) {
      localStorage.setItem('hostel_user_session', JSON.stringify(userSession));
    } else {
      localStorage.removeItem('hostel_user_session');
    }
  }, [userSession]);

  useEffect(() => {
    localStorage.setItem('hostel_menu', JSON.stringify(menuList));
  }, [menuList]);

  useEffect(() => {
    localStorage.setItem('hostel_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem('hostel_complaints', JSON.stringify(complaints));
  }, [complaints]);

  useEffect(() => {
    localStorage.setItem('hostel_attendance', JSON.stringify(attendanceSummaries));
  }, [attendanceSummaries]);

  useEffect(() => {
    localStorage.setItem('hostel_alerts', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem('hostel_leave_passes', JSON.stringify(leavePasses));
  }, [leavePasses]);

  useEffect(() => {
    localStorage.setItem('hostel_timing_config', JSON.stringify(timingConfig));
  }, [timingConfig]);

  useEffect(() => {
    localStorage.setItem('hostel_year_group_messages', JSON.stringify(yearGroupMessages));
  }, [yearGroupMessages]);

  useEffect(() => {
    localStorage.setItem('hostel_room_directory_visible', JSON.stringify(isRoomDirectoryVisibleToStudents));
  }, [isRoomDirectoryVisibleToStudents]);

  useEffect(() => {
    localStorage.setItem('hostel_outing_rules', JSON.stringify(outingRules));
  }, [outingRules]);

  // AUTO ALLOT ROOM ON ADMISSION (Syncs with Cloud)
  const handleAutoAllotToRoom = (roomNumber: string, block: BlockName, studentData: any) => {
    const cleanRoomNo = roomNumber.trim();
    const existingRoom = rooms.find(
      (r) => r.roomNumber.toLowerCase() === cleanRoomNo.toLowerCase() || r.roomNumber.toLowerCase().includes(cleanRoomNo.toLowerCase())
    );

    let updatedRoomsList: Room[] = [];

    if (existingRoom) {
      const currentOccupants = existingRoom.occupants || [];
      if (currentOccupants.length >= existingRoom.capacity) {
        return {
          success: false,
          message: `⛔ ROOM FULL: Room ${existingRoom.roomNumber} (${existingRoom.block}) pehle se full hai (${currentOccupants.length}/${existingRoom.capacity} Beds Occupied)!`
        };
      }

      const newOccupant: RoomOccupant = {
        ...studentData,
        id: `std-${Date.now()}`
      };

      updatedRoomsList = rooms.map((r) =>
        r.id === existingRoom.id
          ? { ...r, occupants: [...currentOccupants, newOccupant] }
          : r
      );
    } else {
      const newRoom: Room = {
        id: `${block.toLowerCase()}-${Date.now()}`,
        block,
        roomNumber: cleanRoomNo,
        floor: parseInt(cleanRoomNo.replace(/\D/g, '')[0] || '1', 10) || 1,
        capacity: 2,
        facilities: ['High-Speed LAN', 'Balcony', 'Study Desks'],
        isMaintained: true,
        occupants: [{ ...studentData, id: `std-${Date.now()}` }]
      };

      updatedRoomsList = [...rooms, newRoom];
    }

    setRooms(updatedRoomsList);
    hostelDB.saveAllRoomsToCloud(updatedRoomsList);

    return {
      success: true,
      message: `✅ Allotted to Room ${cleanRoomNo} (${existingRoom ? existingRoom.occupants.length + 1 : 1}/${existingRoom ? existingRoom.capacity : 2} Beds).`
    };
  };

  // 🎯 Push Notice Handler (Only Name + Face ID)
  const handlePushMissedAttendanceNotice = (yearGroup: 1 | 2 | 3 | 4, studentName: string, faceId: string) => {
    const now = new Date();
    const timeStr = `${now.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const missedMsg: YearGroupMessage = {
      id: `auto-${Date.now()}`,
      yearGroup,
      senderName: 'Hostel System Automation',
      senderRole: 'System Automation',
      message: `🚨 MISSED BIOMETRIC ATTENDANCE ALERT:\n👤 Student Name: ${studentName}\n🆔 Biometric Face ID: ${faceId}\n\n⚠️ Turant Main Gate par jakar apna Biometric Face ID punch karein.`,
      timestamp: timeStr,
      isAutomatedMissedNotice: true,
      flaggedStudentName: studentName
    };

    setYearGroupMessages((prev) => [missedMsg, ...prev]);
  };

  // RE-ALLOT ON STUDENT EDIT (Syncs with Cloud)
  const handleReallotStudentRoom = (oldRoomNumber: string, newRoomNumber: string, block: BlockName, studentData: any) => {
    const cleanOldRoom = oldRoomNumber.trim();
    const cleanNewRoom = newRoomNumber.trim();

    if (cleanOldRoom.toLowerCase() === cleanNewRoom.toLowerCase()) {
      const updated = rooms.map((r) => {
        if (r.roomNumber.toLowerCase() === cleanOldRoom.toLowerCase() && r.occupants) {
          return {
            ...r,
            occupants: r.occupants.map((occ) =>
              occ.rollNo.toUpperCase() === studentData.rollNo.toUpperCase()
                ? { ...occ, ...studentData }
                : occ
            )
          };
        }
        return r;
      });
      setRooms(updated);
      hostelDB.saveAllRoomsToCloud(updated);
      return { success: true, message: 'Profile updated in same room.' };
    }

    const targetNewRoom = rooms.find(
      (r) => r.roomNumber.toLowerCase() === cleanNewRoom.toLowerCase()
    );

    if (targetNewRoom) {
      const occupantsInNew = targetNewRoom.occupants || [];
      if (occupantsInNew.length >= targetNewRoom.capacity) {
        return {
          success: false,
          message: `⛔ NEW ROOM FULL: Room ${targetNewRoom.roomNumber} is already full (${occupantsInNew.length}/${targetNewRoom.capacity} Beds)!`
        };
      }
    }

    let updatedRoomsList = rooms.map((r) => {
      if (r.roomNumber.toLowerCase() === cleanOldRoom.toLowerCase() && r.occupants) {
        return {
          ...r,
          occupants: r.occupants.filter((occ) => occ.rollNo.toUpperCase() !== studentData.rollNo.toUpperCase())
        };
      }
      return r;
    });

    if (targetNewRoom) {
      updatedRoomsList = updatedRoomsList.map((r) => {
        if (r.id === targetNewRoom.id) {
          return {
            ...r,
            occupants: [...(r.occupants || []), { ...studentData, id: `std-${Date.now()}` }]
          };
        }
        return r;
      });
    } else {
      const brandNewRoom: Room = {
        id: `${block.toLowerCase()}-${Date.now()}`,
        block,
        roomNumber: cleanNewRoom,
        floor: parseInt(cleanNewRoom.replace(/\D/g, '')[0] || '1', 10) || 1,
        capacity: 2,
        facilities: ['High-Speed LAN', 'Balcony', 'Study Desks'],
        isMaintained: true,
        occupants: [{ ...studentData, id: `std-${Date.now()}` }]
      };
      updatedRoomsList.push(brandNewRoom);
    }

    setRooms(updatedRoomsList);
    hostelDB.saveAllRoomsToCloud(updatedRoomsList);

    return {
      success: true,
      message: `✅ Student moved from Room ${cleanOldRoom} to Room ${cleanNewRoom}!`
    };
  };

  const handleRemoveOccupantFromRoom = (roomNumber: string, studentRoll: string) => {
    const updated = rooms.map((r) => {
      if (r.occupants) {
        return {
          ...r,
          occupants: r.occupants.filter((occ) => occ.rollNo.toUpperCase() !== studentRoll.toUpperCase())
        };
      }
      return r;
    });
    setRooms(updated);
    hostelDB.saveAllRoomsToCloud(updated);
  };

  if (!userSession) {
    return <LoginPage onLogin={(session) => setUserSession(session)} />;
  }

  const role = userSession.role;

  if (role === 'guard') {
    return (
      <GuardTerminal
        leavePasses={leavePasses}
        onRecordGateScan={async (id, action, guardName) => {
          const now = new Date();
          const nowStr = `${now.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

          const targetPass = leavePasses.find((p) => p.id === id);
          if (!targetPass) return;

          const currentLogs = targetPass.gateScanLogs || [];
          const newCount = (targetPass.gateMovementCount || 0) + 1;
          const newLog = { timestamp: nowStr, action, verifiedByGuard: guardName || 'Main Gate Guard' };
          const newStatus: LeaveStatus = action === 'EXITED' ? 'Departed' : 'Returned';

          setLeavePasses((prev) => {
            const updated = prev.map((p) =>
              p.id === id
                ? {
                    ...p,
                    status: newStatus,
                    gateMovementCount: newCount,
                    gateScanLogs: [newLog, ...currentLogs]
                  }
                : p
            );
            localStorage.setItem('hostel_leave_passes', JSON.stringify(updated));
            return updated;
          });

          await hostelDB.updatePassStatusInCloud(id, newStatus, {
            gateMovementCount: newCount,
            gateScanLogs: [newLog, ...currentLogs]
          });
        }}
        userSession={userSession}
        onLogout={() => setUserSession(null)}
      />
    );
  }

  const activeAlertCount = alerts.filter((a) => a.active).length;
  const bunkCount = attendanceSummaries.filter((s) => s.collegeBunkFlagToday).length;
  const missedBiometricCount = attendanceSummaries.filter((s) =>
    s.missedDates.includes('2026-08-03')
  ).length;
  const activeLeavePassCount = leavePasses.filter((p) => p.status === 'Applied' || p.status === 'Departed').length;

  const handleLogout = () => {
    setUserSession(null);
  };

  const handleApplyLeavePass = async (
    newPassData: Omit<HomeLeavePass, 'id' | 'createdAt' | 'status' | 'parentSmsSent'>
  ) => {
    const isGym = !!newPassData.isGymPass || newPassData.passCategory === 'Gym Outing';
    const newPass: HomeLeavePass = {
      ...newPassData,
      id: `pass-${Date.now()}`,
      status: isGym ? 'Approved' : 'Applied',
      parentSmsSent: false,
      createdAt: new Date().toISOString(),
      ...(isGym
        ? {
            verificationToken: newPassData.verificationToken || `WDN-GYM-${newPassData.rollNo}`,
            wardenApprovedBy: 'Chief Warden Office (Gym Roster)'
          }
        : newPassData.verificationToken
        ? { verificationToken: newPassData.verificationToken }
        : {})
    };

    // Optimistic immediate local + storage update so Student & Warden pages update instantly
    saveUnsyncedPass(newPass);
    setLeavePasses((prev) => {
      const updated = [newPass, ...prev.filter((p) => p.id !== newPass.id)];
      localStorage.setItem('hostel_leave_passes', JSON.stringify(updated));
      return updated;
    });

    const savedToCloud = await hostelDB.savePassToCloud(newPass);
    if (savedToCloud) {
      removeUnsyncedPass(newPass.id);
    }
  };

  const handleAddGymMember = async (member: GymMemberRecord) => {
    const cleanRoll = member.rollNo.trim().toUpperCase();
    const updated = [...gymMembers.filter((g) => g.rollNo.trim().toUpperCase() !== cleanRoll), member];
    setGymMembers(updated);
    localStorage.setItem('hostel_gym_members', JSON.stringify(updated));

    // Auto-create an Approved Daily Gym Pass in leavePasses
    const gymPass: HomeLeavePass = {
      id: `pass-gym-${Date.now()}`,
      studentId: cleanRoll,
      studentName: member.studentName,
      rollNo: cleanRoll,
      block: member.block,
      roomNumber: member.roomNumber,
      studentPhone: '+91 98765 43210',
      parentPhone: '+91 98123 45678',
      destination: 'Campus Fitness Gym',
      departureDate: member.gymShift.split('-')[0].trim(),
      expectedReturnDate: member.gymShift.split('-')[1]?.trim() || '08:00 PM',
      reason: `Permanent Daily Gym Shift (${member.gymShift})`,
      passCategory: 'Gym Outing',
      year: member.year,
      isGymPass: true,
      gymShift: member.gymShift,
      status: 'Approved',
      verificationToken: `WDN-GYM-${cleanRoll}`,
      wardenApprovedBy: 'Chief Warden Office (Gym Roster)',
      parentSmsSent: false,
      createdAt: new Date().toISOString()
    };

    saveUnsyncedPass(gymPass);
    setLeavePasses((prev) => {
      const nextPasses = [gymPass, ...prev.filter((p) => p.verificationToken !== gymPass.verificationToken)];
      localStorage.setItem('hostel_leave_passes', JSON.stringify(nextPasses));
      return nextPasses;
    });

    await hostelDB.saveGymMemberToCloud(member);
    const savedToCloud = await hostelDB.savePassToCloud(gymPass);
    if (savedToCloud) {
      removeUnsyncedPass(gymPass.id);
    }
  };

  const handleRemoveGymMember = async (id: string, rollNo: string) => {
    const cleanRoll = rollNo.trim().toUpperCase();
    const updatedGym = gymMembers.filter((g) => g.id !== id && g.rollNo.trim().toUpperCase() !== cleanRoll);
    setGymMembers(updatedGym);
    localStorage.setItem('hostel_gym_members', JSON.stringify(updatedGym));

    // Immediately mark all Gym Passes for this student as Rejected in state + localStorage
    setLeavePasses((prev) => {
      const updatedPasses = prev.map((p) =>
        p.isGymPass && p.rollNo.trim().toUpperCase() === cleanRoll
          ? {
              ...p,
              status: 'Rejected' as LeaveStatus,
              reason: 'Gym Membership Revoked by Warden Office',
              wardenApprovedBy: 'Chief Warden Office (Revoked)'
            }
          : p
      );
      localStorage.setItem('hostel_leave_passes', JSON.stringify(updatedPasses));
      return updatedPasses;
    });

    // Sync deletion & pass revocation to Cloud
    try {
      await hostelDB.deleteGymMemberFromCloud(id, rollNo);
      await hostelDB.revokeAllGymPassesInCloud(cleanRoll);
    } catch (e) {
      console.error('Error syncing gym revoke to cloud:', e);
    }
  };

  const handleUpdateLeaveStatus = async (id: string, status: LeaveStatus) => {
    if (role !== 'warden') return;

    const targetPass = leavePasses.find((p) => p.id === id);
    const isRevoking = status === 'Rejected';
    const generatedToken = status === 'Approved'
      ? `WDN-SEAL-${Math.floor(1000 + Math.random() * 9000)}-AUTHENTICATED`
      : undefined;

    const extraData: Partial<HomeLeavePass> = {
      ...(generatedToken ? { verificationToken: generatedToken } : {}),
      wardenApprovedBy: status === 'Approved' ? 'Chief Warden Office' : 'Chief Warden Office (Revoked)',
      ...(isRevoking ? { reason: targetPass?.isGymPass ? 'Gym Membership Revoked by Warden Office' : 'Pass Revoked by Warden Office' } : {})
    };

    const cleanRoll = targetPass?.rollNo?.trim().toUpperCase() || '';

    // 1. Immediate optimistic UI & localStorage update
    if (targetPass && targetPass.isGymPass && isRevoking) {
      const updatedGym = gymMembers.filter((g) => g.rollNo.trim().toUpperCase() !== cleanRoll);
      setGymMembers(updatedGym);
      localStorage.setItem('hostel_gym_members', JSON.stringify(updatedGym));
    }

    setLeavePasses((prev) => {
      const updatedPasses = prev.map((p) => {
        if (p.id === id) {
          return { ...p, status, ...extraData };
        }
        if (targetPass?.isGymPass && isRevoking && p.isGymPass && p.rollNo.trim().toUpperCase() === cleanRoll) {
          return {
            ...p,
            status: 'Rejected' as LeaveStatus,
            reason: 'Gym Membership Revoked by Warden Office',
            wardenApprovedBy: 'Chief Warden Office (Revoked)'
          };
        }
        return p;
      });
      localStorage.setItem('hostel_leave_passes', JSON.stringify(updatedPasses));
      return updatedPasses;
    });

    // 2. Persist to Firestore Cloud
    try {
      await hostelDB.updatePassStatusInCloud(id, status, extraData);
      if (targetPass && targetPass.isGymPass && isRevoking) {
        const gymMember = gymMembers.find((g) => g.rollNo.trim().toUpperCase() === cleanRoll);
        await hostelDB.deleteGymMemberFromCloud(gymMember?.id || id, cleanRoll);
        await hostelDB.revokeAllGymPassesInCloud(cleanRoll);
      }
    } catch (e) {
      console.error('Error updating pass status in cloud:', e);
    }
  };

  const handleRecordGateScan = async (id: string, action: 'EXITED' | 'RE_ENTERED', guardName: string = 'Main Gate Security Guard') => {
    const now = new Date();
    const nowStr = `${now.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const targetPass = leavePasses.find((p) => p.id === id);
    if (!targetPass) return;

    const currentLogs = targetPass.gateScanLogs || [];
    const newCount = (targetPass.gateMovementCount || 0) + 1;
    const newLog = { timestamp: nowStr, action, verifiedByGuard: guardName };
    const newStatus: LeaveStatus = action === 'EXITED' ? 'Departed' : 'Returned';

    setLeavePasses((prev) => {
      const updated = prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status: newStatus,
              gateMovementCount: newCount,
              gateScanLogs: [newLog, ...currentLogs]
            }
          : p
      );
      localStorage.setItem('hostel_leave_passes', JSON.stringify(updated));
      return updated;
    });

    await hostelDB.updatePassStatusInCloud(id, newStatus, {
      gateMovementCount: newCount,
      gateScanLogs: [newLog, ...currentLogs]
    });
  };

  const handleUpdateMenu = (updatedMenu: DayMessMenu[]) => {
    if (role !== 'warden') return;
    setMenuList(updatedMenu);
  };

  const handleUpdateRoom = (roomId: string, updatedFields: Partial<Room>) => {
    if (role !== 'warden') return;
    const updated = rooms.map((r) => (r.id === roomId ? { ...r, ...updatedFields } : r));
    setRooms(updated);
    hostelDB.saveAllRoomsToCloud(updated);
  };

  const handleAddRoom = (newRoomData: Omit<Room, 'id' | 'occupants'>) => {
    if (role !== 'warden') return;
    const newRoom: Room = {
      ...newRoomData,
      id: `${newRoomData.block.toLowerCase()}-${Date.now()}`,
      occupants: []
    };
    const updated = [...rooms, newRoom];
    setRooms(updated);
    hostelDB.saveAllRoomsToCloud(updated);
  };

  const handleDeleteRoom = (roomId: string) => {
    if (role !== 'warden') return;
    const updated = rooms.filter((r) => r.id !== roomId);
    setRooms(updated);
    hostelDB.deleteRoomFromCloud(roomId);
  };

  const handleUpdateOccupant = (
    roomId: string,
    occupantId: string,
    updatedFields: Partial<RoomOccupant>
  ) => {
    if (role !== 'warden') return;
    const updated = rooms.map((r) => {
      if (r.id === roomId) {
        return {
          ...r,
          occupants: r.occupants.map((occ) => (occ.id === occupantId ? { ...occ, ...updatedFields } : occ))
        };
      }
      return r;
    });
    setRooms(updated);
    hostelDB.saveAllRoomsToCloud(updated);
  };

  const handleRemoveOccupant = (roomId: string, occupantId: string) => {
    if (role !== 'warden') return;
    const updated = rooms.map((r) => {
      if (r.id === roomId) {
        return {
          ...r,
          occupants: r.occupants.filter((occ) => occ.id !== occupantId)
        };
      }
      return r;
    });
    setRooms(updated);
    hostelDB.saveAllRoomsToCloud(updated);
  };

  const handleAddOccupant = (roomId: string, occupantData: Omit<RoomOccupant, 'id'>) => {
    if (role !== 'warden') return;
    const newOccupant: RoomOccupant = {
      ...occupantData,
      id: `std-${Date.now()}`
    };
    const updated = rooms.map((r) =>
      r.id === roomId ? { ...r, occupants: [...r.occupants, newOccupant] } : r
    );
    setRooms(updated);
    hostelDB.saveAllRoomsToCloud(updated);
  };

  const handleAddComplaint = (
    newComplaintData: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'status'>
  ) => {
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${(now.getMonth() + 1)
      .toString()
      .padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now
      .getHours()
      .toString()
      .padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const newComplaint: Complaint = {
      ...newComplaintData,
      id: `CMP-${Math.floor(800 + Math.random() * 200)}`,
      status: 'Pending',
      createdAt: formattedDate,
      updatedAt: formattedDate
    };

    setComplaints([newComplaint, ...complaints]);
  };

  const handleUpdateComplaintStatus = (
    id: string,
    status: ComplaintStatus,
    remarks?: string,
    assignedTo?: string
  ) => {
    if (role !== 'warden') return;
    setComplaints(
      complaints.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            status,
            wardenRemarks: remarks || c.wardenRemarks,
            assignedTo: assignedTo || c.assignedTo,
            updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        }
        return c;
      })
    );
  };

  const handleToggleBiometricToday = (studentId: string) => {
    if (role !== 'warden') return;
    setAttendanceSummaries(
      attendanceSummaries.map((s) => {
        if (s.studentId === studentId) {
          const hasMissedToday = s.missedDates.includes('2026-08-03');
          if (hasMissedToday) {
            return {
              ...s,
              presentCount: s.presentCount + 1,
              missedCount: Math.max(0, s.missedCount - 1),
              missedDates: s.missedDates.filter((d) => d !== '2026-08-03')
            };
          } else {
            return {
              ...s,
              presentCount: Math.max(0, s.presentCount - 1),
              missedCount: s.missedCount + 1,
              missedDates: [...s.missedDates, '2026-08-03']
            };
          }
        }
        return s;
      })
    );
  };

  const handleExcuseMissedDate = (studentId: string, date: string) => {
    if (role !== 'warden') return;
    setAttendanceSummaries(
      attendanceSummaries.map((s) => {
        if (s.studentId === studentId) {
          return {
            ...s,
            leaveCount: s.leaveCount + 1,
            missedCount: Math.max(0, s.missedCount - 1),
            missedDates: s.missedDates.filter((d) => d !== date)
          };
        }
        return s;
      })
    );
  };

  const handleAddAlert = (newAlertData: Omit<AlertNotice, 'id' | 'timestamp' | 'active'>) => {
    if (role !== 'warden') return;
    const newAlert: AlertNotice = {
      ...newAlertData,
      id: `alt-${Date.now()}`,
      timestamp: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      active: true
    };

    setAlerts([newAlert, ...alerts]);
  };

  const handleToggleAlertStatus = (id: string) => {
    if (role !== 'warden') return;
    setAlerts(
      alerts.map((a) => {
        if (a.id === id) {
          return { ...a, active: !a.active };
        }
        return a;
      })
    );
  };

  const handleSendYearGroupMessage = (yearGroup: 1 | 2 | 3 | 4, text: string) => {
    if (role !== 'warden') return;
    const now = new Date();
    const timeStr = `${now.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const newMsg: YearGroupMessage = {
      id: `msg-${Date.now()}`,
      yearGroup,
      senderName: 'Chief Warden Office',
      senderRole: role,
      message: text,
      timestamp: timeStr
    };

    setYearGroupMessages([newMsg, ...yearGroupMessages]);
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-200 ${
      isDarkMode ? 'bg-[#0B1220] text-[#F8FAFC]' : 'bg-[#FFFFFF] text-[#000000]'
    }`}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        role={role}
        userSession={userSession}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        activeAlertCount={activeAlertCount}
        bunkCount={bunkCount}
        missedBiometricCount={missedBiometricCount}
        activeLeavePassCount={activeLeavePassCount}
        onGoBack={handleGoBack}
        canGoBack={canGoBack}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab: Student Admission Manager */}
        {activeTab === 'students' && (role === 'warden' || role === 'college_admin') && (
          <StudentManager
            role={role}
            rooms={rooms}
            onAutoAllotToRoom={handleAutoAllotToRoom}
            onReallotStudentRoom={handleReallotStudentRoom}
            onRemoveOccupantFromRoom={handleRemoveOccupantFromRoom}
            gymMembers={gymMembers}
          />
        )}

        {activeTab === 'leave' && (
          <HomeLeaveSection
            leavePasses={leavePasses}
            onApplyLeavePass={handleApplyLeavePass}
            onUpdateLeaveStatus={handleUpdateLeaveStatus}
            userSession={userSession}
            role={role}
            outingRules={outingRules}
            onUpdateOutingRules={(newRules) => {
              if (role === 'warden') setOutingRules(newRules);
            }}
            onRecordGateScan={handleRecordGateScan}
            gymMembers={gymMembers}
            onAddGymMember={handleAddGymMember}
            onRemoveGymMember={handleRemoveGymMember}
            rooms={rooms}
          />
        )}

        {activeTab === 'mess' && (
          <MessMenuSection
            menuList={menuList}
            onUpdateMenu={handleUpdateMenu}
            role={role}
          />
        )}

        {activeTab === 'rooms' && (
          <div className="space-y-8">
            {(role === 'warden' || role === 'college_admin') && (
              <StudentManager
                role={role}
                rooms={rooms}
                onAutoAllotToRoom={handleAutoAllotToRoom}
                onReallotStudentRoom={handleReallotStudentRoom}
                onRemoveOccupantFromRoom={handleRemoveOccupantFromRoom}
              />
            )}

            <RoomOccupancySection
              rooms={rooms}
              onAddRoom={handleAddRoom}
              onDeleteRoom={handleDeleteRoom}
              onAddOccupant={handleAddOccupant}
              onUpdateRoom={handleUpdateRoom}
              onUpdateOccupant={handleUpdateOccupant}
              onRemoveOccupant={handleRemoveOccupant}
              role={role}
              isRoomDirectoryVisibleToStudents={isRoomDirectoryVisibleToStudents}
              onToggleRoomDirectoryVisibility={() => {
                if (role === 'warden') setIsRoomDirectoryVisibleToStudents(!isRoomDirectoryVisibleToStudents);
              }}
            />
          </div>
        )}

        {activeTab === 'complaints' && (
          <ComplaintsSection
            complaints={complaints}
            onAddComplaint={handleAddComplaint}
            onUpdateComplaintStatus={handleUpdateComplaintStatus}
            onViewMedia={(media) => setActiveMedia(media)}
            role={role}
          />
        )}

        {activeTab === 'attendance' && (
          <div className="space-y-6">
            {/* 🎯 Year-Wise Missed Attendance & 1-Click Push Terminal */}
            <MissedAttendanceManager
              role={role}
              onSendNoticeToGroup={handlePushMissedAttendanceNotice}
            />

            <AttendanceSection
              summaries={attendanceSummaries}
              onToggleBiometricToday={handleToggleBiometricToday}
              onExcuseMissedDate={handleExcuseMissedDate}
              role={role}
              userSession={userSession}
              timingConfig={timingConfig}
              onUpdateTimingConfig={(newTiming) => {
                if (role === 'warden') setTimingConfig(newTiming);
              }}
            />
          </div>
        )}

        {activeTab === 'groups' && (
          <YearGroupsSection
            messages={yearGroupMessages}
            onSendMessage={handleSendYearGroupMessage}
            userSession={userSession}
            role={role}
          />
        )}

        {activeTab === 'bunk' && (
          <BunkAlertSection
            summaries={attendanceSummaries}
            role={role}
            rooms={rooms}
            onUpdateOccupant={handleUpdateOccupant}
            onUpdateAttendanceSummaries={(newSummaries) => setAttendanceSummaries(newSummaries)}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsSection
            alerts={alerts}
            onAddAlert={handleAddAlert}
            onToggleAlertStatus={handleToggleAlertStatus}
            role={role}
          />
        )}
      </main>

      <MediaModal
        media={activeMedia}
        onClose={() => setActiveMedia(null)}
      />
    </div>
  );
}