import React, { useEffect, useState } from "react";
import { Table, Tag, Tabs, Spin, Alert, Dropdown, Menu, Button } from "antd";
import { DownOutlined } from "@ant-design/icons";
import axios from "axios";
import "../style/styletable.css";

const ticketData = "/v1/tickets";
const apiToken = process.env.REACT_APP_API_TOKEN;

const Tableupdate = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!apiToken) {
      setError(new Error("API token is missing"));
      setLoading(false);
      return;
    }

    axios
    .get('/v1/users/email/somchai@example.com', {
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

  const handleStatusChange = (ticketId, newStatus) => {
    if (!user) {
      setError(new Error("User data is missing"));
      return;
    }

    console.log("Updating ticket:", { ticketId, newStatus });

    axios
      .put(
        `/v1/tickets/${ticketId}`,
        { status: newStatus, email: user.email },
        {
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        }
      )
      
      .then((response) => {
        console.log("Update response:", response.data);

        setTickets((prevTickets) => {
            const updatedTickets = prevTickets.map((ticket) =>
              ticket.id === ticketId ? { ...ticket, status: newStatus } : ticket
            );
    
            console.log("Updated tickets state:", updatedTickets);
            return updatedTickets;
          });
        })
      .catch((error) => {
        setError(error);
      });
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

  const getStatusMenu = (ticket) => {
    const { status } = ticket;
    const menuItems = [];

    if (status === "pending") {
      menuItems.push(
        <Menu.Item
          key="accepted"
          onClick={() => handleStatusChange(ticket.id, "accepted")}
        >
          Accepted
        </Menu.Item>,
        <Menu.Item
          key="rejected"
          onClick={() => handleStatusChange(ticket.id, "rejected")}
        >
          Rejected
        </Menu.Item>
      );
    } else if (status === "accepted") {
      menuItems.push(
        <Menu.Item
          key="resolved"
          onClick={() => handleStatusChange(ticket.id, "resolved")}
        >
          Resolved
        </Menu.Item>,
        <Menu.Item
          key="rejected"
          onClick={() => handleStatusChange(ticket.id, "rejected")}
        >
          Rejected
        </Menu.Item>
      );
    }

    return <Menu>{menuItems}</Menu>;
  };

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
      title: "ผู้อัปเดต",
      dataIndex: "last_updated_by",
      width: "20%",
    },
    {
      title: "สถานะ",
      dataIndex: "status",
      filters: statusFilters,
      onFilter: (value, record) => record.status === value,
      render: (status, ticket) => {
        const colorMap = {
          pending: "gold",
          accepted: "blue",
          resolved: "green",
          rejected: "red",
        };
        return (
          <Dropdown
            overlay={getStatusMenu(ticket)}
            disabled={status === "resolved" || status === "rejected"}
          >
            <Button
            style={{
            backgroundColor: colorMap[status],
            color: "white",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
          }}>
              {status.toUpperCase()} <DownOutlined style={{ marginLeft: 5 }} />
            </Button>
          </Dropdown>
        );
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
    </>
  );
};

export default Tableupdate;
