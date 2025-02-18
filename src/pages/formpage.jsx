import React, { useState } from 'react';
import {
  DesktopOutlined,
  FileOutlined,
  PieChartOutlined,
} from '@ant-design/icons';
import { Breadcrumb, Layout, Menu, Modal, Form, Input, theme } from 'antd';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Forms from '../component/form';
import '../style/show.css';

const apiToken = process.env.REACT_APP_API_TOKEN;

const { Header, Content, Sider } = Layout;

function getItem(label, key, icon, children, onClick) {
  return {
    key,
    icon,
    children,
    label,
    onClick,
  };
}

const FormPage = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const showLoginModal = () => {
    setIsModalVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      const userData = `/v1/users/email/${values.email}`;
      try {
        const response = await axios.get(userData, {
          headers: {
            'Authorization': `Bearer ${apiToken}`
          }
        });
        console.log('Values form:', values);
        const user = response.data;
        console.log('User:', user);

        if (values.role === 'admin' && user.role === 'admin' && user.email === values.email && user.firstname === values.firstname) {
          setAlertMessage('เข้าสู่ระบบสำเร็จ');
          setIsModalVisible(false);
          navigate('/edit-status');
        } else {
          if (values.role === 'admin' && user.email !== values.email) {
            setAlertMessage('อีเมลไม่ถูกต้อง');
            setAlertModalVisible(true);
          } else if (values.role === 'admin' && user.firstname !== values.firstname) {
            setAlertMessage('ชื่อไม่ถูกต้อง');
            setAlertModalVisible(true);
          } else {
            setAlertMessage('คุณไม่มีสิทธิ์เข้าถึงหน้านี้ เนื่องจากคุณไม่ใช่ผู้ดูแลระบบ');
            setAlertModalVisible(true);
          }
        }
      } catch (error) {
        setAlertMessage('เกิดข้อผิดพลาดในการตรวจสอบข้อมูล');
        setAlertModalVisible(true);
        console.error('Error:', error);
      }
    });
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleAlertOk = () => {
    setAlertModalVisible(false);
  };

  const items = [
    getItem('ตั๋วทั้งหมด', '1', <PieChartOutlined />, null, () => navigate('/')),
    getItem('สร้างตั๋ว', '2', <DesktopOutlined />, null, () => navigate('/form')),
    getItem('อัปเดตสถานะ', '5', <FileOutlined />, null, showLoginModal),
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
        <div className="demo-logo-vertical" />
        <Menu theme="dark" defaultSelectedKeys={['2']} mode="inline" items={items} />
      </Sider>
      <Layout>
      <Header
          style={{
            padding: 0,
            background: colorBgContainer,
            textAlign: 'center',
            color: 'dark'
          }}
        >
          <h2 style={{ margin: 0 }}>Help desk Ticket Management System</h2>
        </Header>
        <Content
          style={{
            margin: '0 16px',
          }}
        >
          <Breadcrumb
            style={{
              margin: '16px 0',
            }}
          >
            <Breadcrumb.Item>User</Breadcrumb.Item>
            <Breadcrumb.Item>สร้างตั๋ว</Breadcrumb.Item>
          </Breadcrumb>
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Forms />
          </div>
        </Content>
      </Layout>
      <Modal
              title="เข้าสู่ระบบ"
              visible={isModalVisible}
              onOk={handleOk}
              onCancel={handleCancel}
              okText="ยืนยัน"
              cancelText="ยกเลิก"
            >
              <Form form={form} layout="vertical">
                <Form.Item
                  label="ชื่อ"
                  name="firstname"
                  rules={[{ required: true, message: 'กรุณากรอกชื่อ' }]}
                >
                  <Input placeholder="กรอกชื่อ เช่น สมใจ"/>
                </Form.Item>
                <Form.Item
                  label="Role"
                  name="role"
                  rules={[{ required: true, message: 'กรุณากรอกบทบาท' }]}
                >
                  <Input placeholder="กรอกบทบาท เช่น admin"/>
                </Form.Item>
                <Form.Item
                  label="อีเมล"
                  name="email"
                  rules={[{ required: true, message: 'กรุณากรอกอีเมล' }]}
                >
                  <Input placeholder="กรอกอีเมล"/>
                </Form.Item>
              </Form>
            </Modal>
            <Modal
              title="แจ้งเตือน"
              visible={alertModalVisible}
              onOk={handleAlertOk}
              cancelButtonProps={{ style: { display: 'none' } }}
              okText="ตกลง"
            >
              <p>{alertMessage}</p>
            </Modal>
    </Layout>
  );
};

export default FormPage;