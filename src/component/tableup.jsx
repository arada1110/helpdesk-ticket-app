import React, { useEffect, useState } from "react";
import { Table,Tag,Tabs, Spin, Alert, Button, Modal, Form, Input, Select } from "antd";
import { EditOutlined } from "@ant-design/icons";
import axios from "axios";
import "../style/styletable.css";

const ticketData = "/v1/tickets";
const apiToken = process.env.REACT_APP_API_TOKEN;

const Tableupdate = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (!apiToken) {
      setError(new Error("API token is missing"));
      setLoading(false);
      return;
    }

    axios
      .get("/v1/users/email/somchai@example.com", {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      })
      .then((response) => {
        setUser(response.data);
      })
      .catch((error) => {
        setError(error);
      });

    axios
      .get(ticketData, {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      })
      .then((response) => {
        const formattedTickets = Array.isArray(response.data)
          ? response.data
          : response.data.tickets || [];
        setTickets(formattedTickets);
        setLoading(false);
      })
      .catch((error) => {
        setError(error);
        setLoading(false);
      });
  }, []);

  const handleEdit = (ticket) => {
    setEditingTicket(ticket);
    form.setFieldsValue({
      status: ticket.status,
      description: ticket.description,
    });
    setIsEditModalVisible(true);
  };

  const handleEditOk = () => {
    form.validateFields().then((values) => {
      const { status, description } = values;
      const ticketId = editingTicket.id;

      axios
        .put(
          `/v1/tickets/${ticketId}`,
          { status, description, email: user.email },
          {
            headers: {
              Authorization: `Bearer ${apiToken}`,
            },
          }
        )
        .then((response) => {
          const updatedTicket = response.data;
          setTickets((prevTickets) =>
            prevTickets.map((ticket) =>
              ticket.id === ticketId
                ? {
                    ...ticket,
                    status: updatedTicket.status,
                    description: updatedTicket.description,
                    last_updated_by: user.email,
                    updated_at: updatedTicket.updated_at,
                  }
                : ticket
            )
          );
          setIsEditModalVisible(false);
          setEditingTicket(null);
        })
        .catch((error) => {
          setError(error);
        });
    });
  };

  const handleEditCancel = () => {
    setIsEditModalVisible(false);
    setEditingTicket(null);
  };

  const statusFilters = [
    { text: "Pending", value: "pending" },
    { text: "Accepted", value: "accepted" },
    { text: "Resolved", value: "resolved" },
    { text: "Rejected", value: "rejected" },
  ];

  const contactFilters = [
    ...new Set(tickets.map((ticket) => ticket.contact)),
  ].map((contact) => ({ text: contact, value: contact }));

  const columns = [
    {
      title: "หัวข้อ",
      dataIndex: "title",
      width: "25%",
    },
    {
      title: "รายละเอียด",
      dataIndex: "description",
      width: "25%",
    },
    {
      title: "ผู้ติดต่อ",
      dataIndex: "contact",
      filters: contactFilters,
      onFilter: (value, record) => record.contact === value,
      width: "20%",
    },
    {
      title: "สถานะ",
      dataIndex: "status",
      filters: statusFilters,
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        const colorMap = {
          pending: "gold",
          accepted: "blue",
          resolved: "green",
          rejected: "red",
        };
        return <Tag color={colorMap[status]}>{status.toUpperCase()}</Tag>;
      },
      width: "10%",
    },
    {
      title: "อัปเดตล่าสุด",
      dataIndex: "updated_at",
      sorter: (a, b) => new Date(a.updated_at) - new Date(b.updated_at),
      render: (date) => new Date(date).toLocaleString(),
      width: "20%",
    },
  ];

  const upstatus = [
    {
      title: "หัวข้อ",
      dataIndex: "title",
      width: "20%",
    },
    {
      title: "รายละเอียด",
      dataIndex: "description",
      width: "20%",
    },
    {
      title: "ผู้ติดต่อ",
      dataIndex: "contact",
      filters: contactFilters,
      onFilter: (value, record) => record.contact === value,
      width: "15%",
    },
    {
      title: "ผู้อัปเดต",
      dataIndex: "last_updated_by",
      width: "15%",
    },
    {
      title: "สถานะ",
      dataIndex: "status",
      filters: statusFilters,
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        const colorMap = {
          pending: "gold",
          accepted: "blue",
          resolved: "green",
          rejected: "red",
        };
        return <Tag color={colorMap[status]}>{status.toUpperCase()}</Tag>;
      },
      width: "15%",
    },
    {
      title: "อัปเดตล่าสุด",
      dataIndex: "updated_at",
      sorter: (a, b) => new Date(a.updated_at) - new Date(b.updated_at),
      render: (date) => new Date(date).toLocaleString(),
      width: "15%",
    },
    {
      title: "แก้ไข",
      dataIndex: "edit",
      render: (_, ticket) => (
        <Button icon={<EditOutlined />} onClick={() => handleEdit(ticket)}>
          แก้ไข
        </Button>
      ),
      width: "10%",
    },
  ];

  const getStatusOptions = (currentStatus) => {
    switch (currentStatus) {
      case "pending":
        return [
          { label: "Accepted", value: "accepted" },
          { label: "Rejected", value: "rejected" },
        ];
      case "accepted":
        return [
          { label: "Resolved", value: "resolved" },
          { label: "Rejected", value: "rejected" },
        ];
      case "resolved":
      case "rejected":
      default:
        return [];
    }
  };

  return (
    <>
      {error && (
        <Alert
          message="Error"
          description={error.message}
          type="error"
          showIcon
        />
      )}
      {loading ? (
        <Spin size="large" />
      ) : (
        <Tabs defaultActiveKey="1" centered>
          <Tabs.TabPane tab="ตั๋วทั้งหมด" key="1">
            <Table
              columns={columns}
              dataSource={tickets.map((ticket) => ({
                ...ticket,
                key: ticket.id,
              }))}
              pagination={{ pageSize: 10 }}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab="อัปเดตตั๋ว" key="2">
            <Table
              columns={upstatus}
              dataSource={tickets.map((ticket) => ({
                ...ticket,
                key: ticket.id,
              }))}
              pagination={{ pageSize: 10 }}
            />
          </Tabs.TabPane>
        </Tabs>
      )}

      <Modal
        title="แก้ไขตั๋ว"
        visible={isEditModalVisible}
        onOk={handleEditOk}
        onCancel={handleEditCancel}
        okText="ยืนยัน"
        cancelText="ยกเลิก"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="สถานะ"
            name="status"
            rules={[{ required: true, message: "กรุณาเลือกสถานะ" }]}
          >
            <Select
              options={getStatusOptions(editingTicket?.status)}
              disabled={
                editingTicket?.status === "resolved" ||
                editingTicket?.status === "rejected"
              }
            />
          </Form.Item>
          <Form.Item
            label="รายละเอียด"
            name="description"
            rules={[{ required: true, message: "กรุณากรอกรายละเอียด" }]}
          >
            <Input.TextArea />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Tableupdate;
