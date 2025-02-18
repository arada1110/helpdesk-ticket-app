import React, { useEffect, useState } from "react";
import { Table, Tag } from "antd";
import axios from 'axios';
import '../style/styletable.css';

const ticketData = '/v1/tickets';
const apiToken = process.env.REACT_APP_API_TOKEN;

const Tables = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!apiToken) {
      setError(new Error("API token is missing"));
      setLoading(false);
      return;
    }

    axios.get(ticketData, {
      headers: {
        'Authorization': `Bearer ${apiToken}`
      }
    })
      .then((response) => {
        console.log('API Response:', response.data);
        const formattedTickets = Array.isArray(response.data) ? response.data : response.data.tickets || [];
        console.log("Formatted Tickets:", formattedTickets);
        setTickets(formattedTickets);
        setLoading(false);
      })
      .catch(error => {
        setError(error);
        console.error('There was an error!', error);
        setLoading(false);
      }); 
  }, []);
  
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

  return (
    <>
      {error && <p>Error: {error.message}</p>}

      <Table
        columns={columns}
        dataSource={tickets.map((ticket) => ({ ...ticket, key: ticket.id }))}
        loading={loading}
      />
    </>
  );
};

export default Tables;