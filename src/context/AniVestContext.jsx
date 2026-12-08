import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { PRODUCE_CATALOG } from "../data/seedData";

const AniVestContext = createContext(null);

export function AniVestProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [cooperatives, setCooperatives] = useState([]);
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");

  const refreshAll = useCallback(async (currentUser) => {
    const u = currentUser;
    if (!u) {
      setCooperatives([]);
      setRequests([]);
      setOrders([]);
      setAdminUsers([]);
      setReports([]);
      setActivities([]);
      return;
    }
    setLoadingData(true);
    try {
      const [coopsRes, reqRes, ordRes] = await Promise.all([
        api.getCooperatives(),
        api.getRequests(),
        api.getOrders(),
      ]);
      setCooperatives(coopsRes.cooperatives || []);
      setRequests(reqRes.requests || []);
      setOrders(ordRes.orders || []);

      if (u.role === "admin") {
        const [usersRes, overviewRes, reportsRes] = await Promise.all([
          api.getAdminUsers(),
          api.getAdminOverview(),
          api.getReports(),
        ]);
        setAdminUsers(usersRes.users || []);
        setReports(reportsRes.reports || []);
        setActivities((overviewRes.activities || []).map((a) => ({
          id: a.id,
          actor: a.actor,
          action: a.action,
          role: a.role,
          time: new Date(a.created_at).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
        })));
      } else {
        setAdminUsers([]);
        setReports([]);
        setActivities([]);
      }
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load data.");
      if (err.status === 401 || err.status === 403) {
        setUser(null);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.me();
        if (!mounted) return;
        setUser(res.user || null);
        if (res.user) await refreshAll(res.user);
      } catch {
        if (!mounted) return;
        setUser(null);
      } finally {
        if (mounted) setBooting(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshAll]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setUser(res.user);
    await refreshAll(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    setUser(res.user);
    await refreshAll(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setCooperatives([]);
      setRequests([]);
      setOrders([]);
      setAdminUsers([]);
      setReports([]);
      setActivities([]);
    }
  };

  const updateProfile = async (payload) => {
    const res = await api.updateProfile(payload);
    setUser(res.user);
    return res.user;
  };

  const createWeeklyRequest = async (payload) => {
    const res = await api.createRequest(payload);
    await refreshAll(user);
    return res.request;
  };

  const confirmQuote = async (requestId, quoteId) => {
    const res = await api.confirmQuote(requestId, quoteId);
    await refreshAll(user);
    return res.order;
  };

  const cancelRequest = async (requestId) => {
    await api.deleteRequest(requestId);
    await refreshAll(user);
  };

  const updateCoopStatus = async (coopId, status) => {
    const res = await api.updateCooperative(coopId, { status });
    await refreshAll(user);
    return res.cooperative;
  };

  const addCooperative = async (payload) => {
    const res = await api.createCooperative(payload);
    await refreshAll(user);
    return res.cooperative;
  };

  const advanceOrderStage = async (orderId) => {
    const res = await api.advanceOrder(orderId);
    await refreshAll(user);
    return res.order;
  };

  const updateUserStatus = async (userId, status) => {
    const res = await api.updateAdminUser(userId, { status });
    await refreshAll(user);
    return res.user;
  };

  const createManagedUser = async (payload) => {
    const res = await api.createAdminUser(payload);
    await refreshAll(user);
    return res.user;
  };

  const deleteManagedUser = async (userId) => {
    await api.deleteAdminUser(userId);
    await refreshAll(user);
  };

  const updateSellerCatalog = async (payload) => {
    const res = await api.updateSellerCoop(payload);
    await refreshAll(user);
    return res.cooperative;
  };

  const submitReport = async (payload) => {
    const res = await api.createReport(payload);
    if (user?.role === "admin") await refreshAll(user);
    return res.report;
  };

  const updateReportStatus = async (reportId, payload) => {
    const res = await api.updateReport(reportId, payload);
    await refreshAll(user);
    return res.report;
  };

  const value = useMemo(
    () => ({
      user,
      booting,
      loadingData,
      error,
      cooperatives,
      requests,
      orders,
      adminUsers,
      reports,
      activities,
      produceCatalog: PRODUCE_CATALOG,
      login,
      register,
      logout,
      refreshAll: () => refreshAll(user),
      updateProfile,
      createWeeklyRequest,
      confirmQuote,
      cancelRequest,
      updateCoopStatus,
      addCooperative,
      advanceOrderStage,
      updateUserStatus,
      createManagedUser,
      deleteManagedUser,
      updateSellerCatalog,
      submitReport,
      updateReportStatus,
      clearError: () => setError(""),
    }),
    [user, booting, loadingData, error, cooperatives, requests, orders, adminUsers, reports, activities, refreshAll]
  );

  return <AniVestContext.Provider value={value}>{children}</AniVestContext.Provider>;
}

export function useAniVest() {
  const ctx = useContext(AniVestContext);
  if (!ctx) throw new Error("useAniVest must be used inside AniVestProvider");
  return ctx;
}
