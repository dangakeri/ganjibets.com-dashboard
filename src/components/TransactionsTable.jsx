import { useState, useMemo } from "react";
import * as XLSX from "xlsx";
import moment from "moment";
import {
  Table,
  Modal,
  Button,
  Spin,
  Alert,
  Select,
  DatePicker,
  Radio,
  Typography,
  Input,
} from "antd";
import { FiArrowDown, FiArrowUp, FiFilter, FiDownload } from "react-icons/fi";
import {
  useGetUserTransactions,
  useTransactions,
} from "../hooks/useTransactions";
import { debounce, get } from "lodash";

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text } = Typography;

const exportToExcel = (data, headers, filename) => {
  if (!data || !headers) return;
  const worksheetData = [
    headers.map((h) => h.label),
    ...data.map((item) => headers.map((header) => item[header.key] || "")),
  ];
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
  XLSX.writeFile(
    workbook,
    `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`
  );
};

function TransactionsTable() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [searchPhone, setSearchPhone] = useState("");
  const [filters, setFilters] = useState({
    type: null,
    status: null,
    dateRange: null,
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
  });

  const {
    transactions: allTransactions,
    pagination: apiPagination,
    isLoading,
    error,
  } = useTransactions(pagination.current, pagination.pageSize);

  const {
    getUserTransactions,
    isLoading: isSearching,
    searchResults,
    searchPagination,
  } = useGetUserTransactions();

  const isSearchingMode = searchPhone.length >= 5;
  const displayTransactions = isSearchingMode ? searchResults : allTransactions;
  const displayPagination = isSearchingMode
    ? {
        current: searchPagination.current,
        pageSize: searchPagination.pageSize,
        total: searchPagination.total,
      }
    : {
        current: apiPagination.currentPage,
        pageSize: apiPagination.pageSize,
        total: apiPagination.total,
      };

  const handleTableChange = (newPagination) => {
    if (isSearchingMode) {
      getUserTransactions({
        phone: searchPhone,
        page: newPagination.current,
        limit: newPagination.pageSize,
      });
    } else {
      setPagination({
        current: newPagination.current,
        pageSize: newPagination.pageSize,
      });
    }
  };

  const debouncedSearch = useMemo(
    () =>
      debounce((value) => {
        if (value.length >= 5) {
          getUserTransactions({
            phone: value,
            page: 1,
            limit: pagination.pageSize,
          });
        }
      }, 700),
    [getUserTransactions, pagination.pageSize]
  );

  const handleSearchInput = (e) => {
    const value = e.target.value;
    setSearchPhone(value);
    debouncedSearch(value);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return moment(dateString).format("DD/MM/YYYY, h:mm A");
  };
  const handleCancel = () => {
    setIsModalVisible(false);
  };
  const getStatusBadge = (status) => {
    const statusClasses = {
      success: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      failed: "bg-red-100 text-red-800",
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

  const filteredTransactions = displayTransactions?.filter((tx) => {
    if (filters.type && tx.type !== filters.type) return false;
    if (filters.status && tx.status !== filters.status) return false;
    if (filters.dateRange?.length === 2) {
      const txDate = new Date(tx.date);
      const start = new Date(filters.dateRange[0]);
      const end = new Date(filters.dateRange[1]);
      if (txDate < start || txDate > end) return false;
    }
    return true;
  });

  const handleExport = () => {
    const headers = [
      { label: "Type", key: "type" },
      { label: "Amount (KES)", key: "amount" },
      { label: "Reference", key: "transactionCode" },
      { label: "User ID", key: "_id" },
      { label: "Phone", key: "phone" },
      { label: "Method", key: "method" },
      { label: "Date/Time", key: "date" },
      { label: "Status", key: "status" },
    ];

    const data =
      filteredTransactions?.map((tx) => ({
        type: tx.type
          ? tx.type.charAt(0).toUpperCase() + tx.type.slice(1)
          : "N/A",
        amount: tx.amount ? formatCurrency(tx.amount) : formatCurrency(0),
        transactionCode: tx.transactionCode || "N/A",
        _id: tx._id || "N/A",
        phone: tx.phone || "N/A",
        method: "M-Pesa",
        date: tx.date ? formatDate(tx.date) : "N/A",
        status: tx.status
          ? tx.status.charAt(0).toUpperCase() + tx.status.slice(1)
          : "N/A",
      })) || [];

    exportToExcel(data, headers, "transactions_export");
  };

  const columns = [
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (type) => (
        <div className="flex items-center">
          {type === "deposit" ? (
            <FiArrowUp className="text-green-500" />
          ) : (
            <FiArrowDown className="text-red-500" />
          )}
          <span className="ml-2">
            {type ? type.charAt(0).toUpperCase() + type.slice(1) : "N/A"}
          </span>
        </div>
      ),
    },
    {
      title: "Amount (KES)",
      dataIndex: "amount",
      key: "amount",
      render: (amount, record) => (
        <span
          className={
            record.type === "deposit" ? "text-green-600" : "text-red-600"
          }
        >
          {amount ? formatCurrency(amount) : formatCurrency(0)}
        </span>
      ),
    },
    {
      title: "Reference",
      dataIndex: "transactionCode",
      key: "reference",
      render: (code) => <span className="font-mono">{code || "N/A"}</span>,
    },
    {
      title: "User",
      key: "user",
      render: (_, record) => (
        <div>
          <div>{record._id || "N/A"}</div>
          <div className="text-gray-500">{record.phone || "N/A"}</div>
        </div>
      ),
    },
    {
      title: "Method",
      key: "method",
      render: () => "M-Pesa",
    },
    {
      title: "Date/Time",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (createdAt) => (createdAt ? formatDate(createdAt) : "N/A"),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => getStatusBadge(status),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Button
          type="link"
          onClick={() => {
            setSelectedTransaction(record);
            setIsModalVisible(true);
          }}
        >
          View Details
        </Button>
      ),
    },
  ];
  const handleOk = () => {
    setIsModalVisible(false);
  };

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
        <Alert
          message="Error loading transactions"
          description={error.message}
          type="error"
          showIcon
        />
        <Button className="mt-4" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">
          Transaction History
        </h3>
        <div className="flex gap-2">
          <Input
            placeholder="Search by phone number (min 5 digits)"
            value={searchPhone}
            onChange={handleSearchInput}
            allowClear
          />
          <Button
            icon={<FiFilter />}
            onClick={() => setIsFilterModalVisible(true)}
          >
            Filter
          </Button>
          <Button icon={<FiDownload />} onClick={handleExport}>
            Export
          </Button>
        </div>
      </div>

      <Table
        columns={columns}
        rowKey="_id"
        dataSource={filteredTransactions}
        loading={isSearchingMode ? isSearching : isLoading}
        pagination={{
          current: displayPagination.current,
          pageSize: displayPagination.pageSize,
          total: displayPagination.total,
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50", "100"],
        }}
        onChange={handleTableChange}
      />

      <Modal
        title="Transaction Details"
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={[
          <Button key="back" onClick={handleCancel}>
            Close
          </Button>,
        ]}
      >
        {selectedTransaction && (
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-500">Transaction ID</h4>
              <p>{selectedTransaction.transactionCode || "N/A"}</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-500">Type</h4>
              <p>
                {selectedTransaction.type
                  ? selectedTransaction.type.charAt(0).toUpperCase() +
                    selectedTransaction.type.slice(1)
                  : "N/A"}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-500">Amount</h4>
              <p
                className={
                  selectedTransaction.type === "deposit"
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {selectedTransaction.amount
                  ? formatCurrency(selectedTransaction.amount)
                  : formatCurrency(0)}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-500">User</h4>
              <p>{selectedTransaction._id || "N/A"}</p>
              <p className="text-gray-500">
                {selectedTransaction.phone || "N/A"}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-500">Method</h4>
              <p>M-Pesa</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-500">Date/Time</h4>
              <p>
                {selectedTransaction.date
                  ? formatDate(selectedTransaction.updatedAt)
                  : "N/A"}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-500">Status</h4>
              <p>{getStatusBadge(selectedTransaction.status)}</p>
            </div>
            <pre className="bg-gray-900 text-green-400 p-4 rounded-md overflow-auto text-sm">
              <code>
                {JSON.stringify(selectedTransaction?.trnNarration, null, 2)}
              </code>
            </pre>
          </div>
        )}
      </Modal>

      <Modal
        title="Filter Transactions"
        open={isFilterModalVisible}
        onOk={() => setIsFilterModalVisible(false)}
        onCancel={() => setIsFilterModalVisible(false)}
        footer={[
          <Button
            onClick={() =>
              setFilters({ type: null, status: null, dateRange: null })
            }
          >
            Reset
          </Button>,
          <Button onClick={() => setIsFilterModalVisible(false)}>Close</Button>,
        ]}
      >
        <div className="space-y-4">
          <div>
            <h4 className="font-medium">Transaction Type</h4>
            <Select
              style={{ width: "100%" }}
              value={filters.type}
              onChange={(val) => setFilters({ ...filters, type: val })}
              allowClear
            >
              <Option value="deposit">Deposit</Option>
              <Option value="withdrawal">Withdrawal</Option>
            </Select>
          </div>
          <div>
            <h4 className="font-medium">Status</h4>
            <Radio.Group
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
            >
              <Radio value={null}>All</Radio>
              <Radio value="success">Success</Radio>
              <Radio value="pending">Pending</Radio>
              <Radio value="failed">Failed</Radio>
            </Radio.Group>
          </div>
          <div>
            <h4 className="font-medium">Date Range</h4>
            <RangePicker
              style={{ width: "100%" }}
              value={filters.dateRange}
              onChange={(dates) => setFilters({ ...filters, dateRange: dates })}
              showTime
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default TransactionsTable;
