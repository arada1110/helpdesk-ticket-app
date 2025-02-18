import React, { useState } from 'react';
import { Button, Form, Input, message, Modal } from 'antd';
import axios from 'axios';

const ticket_api_post = '/v1/tickets';
const apiToken = process.env.REACT_APP_API_TOKEN;

const Forms = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [formValues, setFormValues] = useState(null);

  const showModal = (values) => {
    setFormValues(values);
    setIsModalVisible(true);
  };

  const handleOk = async () => {
    setIsModalVisible(false);
    setLoading(true);

    if (!apiToken) {
      setError(new Error('API token is missing'));
      setLoading(false);
      return;
    }

    const payload = {
      title: formValues.title,
      description: formValues.description,
      contact: formValues.contact
    };

    console.log('Sending data:', payload);

    try {
      const response = await axios.post(ticket_api_post, payload, {
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json'
        }
      });
      message.success('ตั๋วถูกสร้างเรียบร้อย!');
      console.log('Create ticket:', response.data);
      form.resetFields();
      message.info('สร้างตั๋วเสร็จแล้ว สามารถตรวจสอบได้ที่หน้า ตั๋วทั้งหมด');
    } catch (error) {
      setError(error);
      message.error('ไม่สามารถสร้างตั๋วได้ กรุณาลองใหม่อีกครั้ง');

      console.error('เกิดข้อผิดพลาด:', error);
      console.error('Error response:', error.response);

      if (error.response) {
        console.error('Error data:', error.response.data);
        console.error('Status:', error.response.status);
      } else if (error.request) {
        console.error('No response received:', error.request);
      } else {
        console.error('Axios error:', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const onFinish = (values) => {
    showModal(values);
  };

  return (
    <>
      {error && <p>เกิดข้อผิดพลาด: {error.message}</p>}
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          requiredMarkValue: 'optional',
        }}
        onFinish={onFinish}
      >
        <Form.Item
          label="หัวข้อ"
          name="title"
          required={false}
          tooltip="ฟิลด์นี้จำเป็น"
        >
          <Input placeholder="กรอกหัวข้อตั๋ว" />
        </Form.Item>
        <Form.Item
          label="รายละเอียด"
          name="description"
          required={false}
          tooltip="ฟิลด์นี้จำเป็น"
        >
          <Input placeholder="กรอกรายละเอียดของตั๋ว" />
        </Form.Item>
        <Form.Item
          label="อีเมล"
          name="contact"
          required={false}
          tooltip="ฟิลด์นี้จำเป็น"
        >
          <Input placeholder="กรอกอีเมล" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            ส่งข้อมูล
          </Button>
        </Form.Item>
      </Form>

      <Modal
        title="ยืนยันข้อมูล"
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        okText="ยืนยัน"
        cancelText="ยกเลิก"
      >
        <p>หัวข้อ: {formValues?.title}</p>
        <p>รายละเอียด: {formValues?.description}</p>
        <p>อีเมล: {formValues?.contact}</p>
      </Modal>
    </>
  );
};

export default Forms;