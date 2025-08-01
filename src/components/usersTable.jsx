import { useState } from "react";
import {
  Table,
  Modal,
  Button,
  Spin,
  Alert,
  DatePicker,
  Select,
  Input,
  Tooltip,
} from "antd";
import * as XLSX from "xlsx";
import { FiDownload, FiSearch } from "react-icons/fi";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import DeletionModal from "./DeletionModal";
import { useGetUsers } from "../hooks/useGetUsers";
import ModalView from "./ModalView";
import { useActions } from "../hooks/useActions";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import MyDrawer from "./Drawer";
import { useGetUserByPhone } from "../hooks/useGetUserByPhone";

const { RangePicker } = DatePicker;
const { Option } = Select;

const exportToExcel = (data, headers, filename) => {
  if (!data || !headers) return;

  // Prepare the worksheet data
  const wsData = [
    headers.map((h) => h.label), // Header row
    ...data.map((item) =>
      headers.map((header) => {
        let value = item[header.key] || "";
        // Convert arrays to strings for better display in Excel
        if (Array.isArray(value)) {
          value = value.join(", ");
        }
        return value;
      })
    ),
  ];

  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

  // Generate file and download
  const excelFilename = `${filename}_${new Date()
    .toISOString()
    .slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, excelFilename);
};

function UsersTable() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchPhone, setSearchPhone] = useState("");

  const {
    users,
    pagination: apiPagination,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetUsers(currentPage, pageSize);
  const { searchUser, isSearching, searchError, searchResults, resetSearch } =
    useGetUserByPhone();

  const showDrawer = () => {
    setOpen(true);
  };

  const onClose = () => {
    setOpen(false);
    setSelectedUser(null);
  };

  const queryClient = useQueryClient();
  const { handlingActionApi, isLoading: loading } = useActions();

  const [filters, setFilters] = useState({
    status: null,
    dateRange: null,
    accountStatus: null,
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      active: "bg-green-100 text-green-800",
      blocked: "bg-red-100 text-red-800",
      inactive: "bg-gray-100 text-gray-800",
    };
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          statusClasses[status] || "bg-gray-100"
        }`}
      >
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : "N/A"}
      </span>
    );
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const handleSearch = (e) => {
    const phone = e.target.value;
    setSearchPhone(phone);

    if (!phone.trim()) {
      resetSearch();
      return;
    }

    if (phone.length >= 4) {
      searchUser({ phone });
    }
  };

  const handleExport = () => {
    const headers = [
      { label: "Phone Number", key: "phone" },
      { label: "User ID", key: "_id" },
      { label: "Balance (KES)", key: "walletBalance" },
      { label: "Account Status", key: "accountStatus" },
      { label: "Created At", key: "createdAt" },
    ];

    const dataToExport = displayedUsers || [];
    const data = dataToExport.map((user) => ({
      phone: user.phone || "N/A",
      _id: user._id || "N/A",
      walletBalance: user.walletBalance
        ? formatCurrency(user.walletBalance)
        : formatCurrency(0),
      accountStatus: user.accountStatus || "N/A",
      createdAt: user.createdAt ? formatDate(user.createdAt) : "N/A",
    }));
    exportToExcel(
      data,
      headers,
      searchResults ? "user_search_results" : "users_export"
    );

    // exportToCSV(
    //   data,
    //   headers,
    //   searchResults ? "user_search_results" : "users_export"
    // );
  };

  const handleStatusChange = (value) => {
    setFilters({ ...filters, status: value });
  };

  const handleAccountStatusChange = (value) => {
    setFilters({ ...filters, accountStatus: value });
  };

  const handleDateChange = (dates) => {
    setFilters({ ...filters, dateRange: dates });
  };

  const handleFilterOk = () => {
    setIsFilterModalVisible(false);
  };

  const handleModalAction = (index) => {
    handlingActionApi(
      { index },
      {
        onSuccess: (data) => {
          toast.success("Success");
          queryClient.invalidateQueries(["users"]);
          setCurrentAction(null);
        },
        onError: (err) => {
          toast.success("Error");
        },
      }
    );
  };

  const handleTableChange = (pagination, filters, sorter) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
    refetch();
  };

  const handleFilterCancel = () => {
    setIsFilterModalVisible(false);
    setFilters({
      status: null,
      dateRange: null,
      accountStatus: null,
    });
  };

  const handleResetFilters = () => {
    setFilters({
      status: null,
      dateRange: null,
      accountStatus: null,
    });
  };

  const filteredUsers = users?.filter((user) => {
    if (filters.status && user.status !== filters.status) return false;
    if (filters.accountStatus && user.accountStatus !== filters.accountStatus)
      return false;
    if (filters.dateRange && filters.dateRange.length === 2) {
      const userDate = new Date(user.createdAt);
      const startDate = new Date(filters.dateRange[0]);
      const endDate = new Date(filters.dateRange[1]);
      if (userDate < startDate || userDate > endDate) return false;
    }
    return true;
  });

  const displayedUsers = searchResults || filteredUsers;

  console.log(displayedUsers);

  const columns = [
    {
      title: "Phone Number",
      dataIndex: "phone",
      key: "phone",
      render: (phone) => phone || "N/A",
    },
    {
      title: "User ID",
      dataIndex: "_id",
      key: "_id",
      render: (id) => id || "N/A",
    },
    {
      title: "Balance (KES)",
      dataIndex: "balance",
      key: "balance",
      render: (balance) => (
        <span className={balance > 1000 ? "text-green-600" : ""}>
          {balance ? formatCurrency(balance) : formatCurrency("0")}
        </span>
      ),
    },
    {
      title: "Account Status",
      dataIndex: "accountStatus",
      key: "accountStatus",
      render: (status) => getStatusBadge(status),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => formatDate(date),
    },
    {
      title: "Actions",
      key: "actions",
      align: "right",
      render: (_, user) => (
        <div>
          <Button
            onClick={() => {
              setSelectedUser(user);
              showDrawer();
            }}
            style={{ backgroundColor: "#16A34A", color: "#fff" }}
            className="bg-green-600 text-white"
          >
            Manage
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden p-6">
        <div className="flex justify-center items-center h-64">
          <Spin size="large" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden p-6">
        <div className="text-center py-10">
          <Alert
            message="Error loading users"
            description={error.message}
            type="error"
            showIcon
          />
          <Button
            type="primary"
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {showDeleteModal && (
        <DeletionModal
          cancelDelete={cancelDelete}
          confirmDelete={confirmDelete}
          id={userToDelete?.id}
          phone={userToDelete?.phone}
        />
      )}

      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">User Management</h3>
        <div className="flex space-x-2 gap-2">
          <div className="flex items-center gap-2">
            <Input
              prefix={<FiSearch className="text-gray-400" />}
              className="flex items-center mr-10 w-64"
              placeholder="Search by phone number"
              value={searchPhone}
              onChange={handleSearch}
              allowClear
              suffix={isSearching ? <Spin size="small" /> : null}
            />
            {searchError && (
              <Tooltip title={searchError.message}>
                <ExclamationCircleOutlined style={{ color: "red" }} />
              </Tooltip>
            )}
          </div>
          <Button
            onClick={() => setIsFilterModalVisible(true)}
            className="flex items-center"
          >
            Filter Users
          </Button>
          <Button
            icon={<FiDownload />}
            className="flex items-center"
            onClick={handleExport}
          >
            Export
          </Button>
        </div>
      </div>

      <Spin spinning={isFetching || isSearching} tip="Loading..." size="large">
        <Table
          columns={columns}
          dataSource={displayedUsers?.map((user) => ({
            ...user,
            balance: user?.wallet?.balance,
            key: user._id,
          }))}
          onChange={handleTableChange}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: searchResults ? searchResults.length : apiPagination.total,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} users`,
          }}
          locale={{
            emptyText:
              searchResults?.length === 0
                ? "No users found matching your search"
                : "No users found",
          }}
        />
      </Spin>

      {/* Drawer for user management */}
      <MyDrawer open={open} onClose={onClose} user={selectedUser}>
        <p>Drawer content here</p>
      </MyDrawer>

      {/* Filter Modal */}
      <Modal
        title="Filter Users"
        open={isFilterModalVisible}
        onOk={handleFilterOk}
        onCancel={handleFilterCancel}
        footer={[
          <Button key="reset" onClick={handleResetFilters}>
            Reset Filters
          </Button>,
          <Button key="back" onClick={handleFilterCancel}>
            Cancel
          </Button>,
          <Button key="submit" type="primary" onClick={handleFilterOk}>
            Apply Filters
          </Button>,
        ]}
      >
        <div className="space-y-4">
          <div>
            <h4 className="font-medium">Account Status</h4>
            <Select
              placeholder="Select account status"
              style={{ width: "100%" }}
              onChange={handleAccountStatusChange}
              value={filters.accountStatus}
              allowClear
            >
              <Option value="active">Active</Option>
              <Option value="blocked">Blocked</Option>
              <Option value="inactive">Inactive</Option>
            </Select>
          </div>

          <div>
            <h4 className="font-medium">Date Range</h4>
            <RangePicker
              style={{ width: "100%" }}
              onChange={handleDateChange}
              value={filters.dateRange}
            />
          </div>
        </div>
      </Modal>

      <Modal
        title={currentAction?.label}
        open={currentAction !== null}
        onOk={handleModalAction}
        onCancel={() => setCurrentAction(null)}
        footer={[
          <Button key="back" onClick={() => setCurrentAction(null)}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={() => handleModalAction(currentAction?.key)}
          >
            {loading ? <Spin /> : "Confirm"}
          </Button>,
        ]}
      >
        <div className="space-y-4">
          <ModalView actionKey={currentAction?.key} />
        </div>
      </Modal>
    </div>
  );
}

export default UsersTable;
