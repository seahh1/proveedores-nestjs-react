import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Popconfirm, Typography, Form, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useState } from 'react';
import {
  getProveedores,
  createProveedor,
  updateProveedor,
  deleteProveedor,
} from '../../api/proveedores.api';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';
import type { Proveedor, ProveedorFormValues } from '../../types/proveedor';
import { ProveedorForm } from './ProveedorForm';
import styles from './Proveedores.module.scss';

const { Title } = Typography;

export function Proveedores() {
  const { t } = useTranslation('proveedores');
  const auth = useAuth();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<ProveedorFormValues>();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const isAdmin = auth.user?.role === UserRole.ADMIN;

  const proveedoresQuery = useQuery({
    queryKey: ['proveedores'],
    queryFn: getProveedores,
  });

  const createMutation = useMutation({
    mutationFn: createProveedor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proveedores'] });
      message.success(t('createSuccess'));
      setModalOpen(false);
    },
    onError: () => {
      message.error(t('saveError'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProveedorFormValues> }) => updateProveedor(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proveedores'] });
      message.success(t('updateSuccess'));
      setModalOpen(false);
    },
    onError: () => {
      message.error(t('saveError'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProveedor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proveedores'] });
      message.success(t('deleteSuccess'));
    },
    onError: () => {
      message.error(t('deleteError'));
    },
  });

  function openCreateModal() {
    setEditingId(null);
    form.resetFields();
    setModalOpen(true);
  }

  function openEditModal(proveedor: Proveedor) {
    setEditingId(proveedor.id);
    form.setFieldsValue(proveedor);
    setModalOpen(true);
  }

  function onFormFinish(values: ProveedorFormValues) {
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: values });
    } else {
      createMutation.mutate(values);
    }
  }

  function onDelete(id: string) {
    deleteMutation.mutate(id);
  }

  useEffect(() => {
    if (proveedoresQuery.isError) {
      message.error(t('loadError'));
    }
  }, [proveedoresQuery.isError, t]);

  const columns: ColumnsType<Proveedor> = [
    { title: t('nombreOrazonSocial'), dataIndex: 'nombreOrazonSocial' },
    { title: t('rfc'), dataIndex: 'rfc' },
    { title: t('email'), dataIndex: 'email' },
    { title: t('telefono'), dataIndex: 'telefono' },
  ];

  const actionsColumn: ColumnsType<Proveedor>[number] = {
    title: t('actions'),
    dataIndex: 'id',
    render: (_value, record) => (
      <>
        <Button
          type="link"
          onClick={() => openEditModal(record)}
        >
          {t('edit')}
        </Button>
        <Popconfirm
          title={t('delete')}
          onConfirm={() => onDelete(record.id)}
        >
          <Button
            type="link"
            danger
          >
            {t('delete')}
          </Button>
        </Popconfirm>
      </>
    ),
  };

  if (isAdmin) {
    columns.push(actionsColumn);
  }

  return (
    <div>
      <div className={styles.header}>
        <Title level={3}>{t('listTitle')}</Title>
        {isAdmin && (
          <Button
            type="primary"
            onClick={openCreateModal}
          >
            {t('create')}
          </Button>
        )}
      </div>
      <Table
        rowKey="id"
        loading={proveedoresQuery.isLoading}
        dataSource={proveedoresQuery.data}
        columns={columns}
        pagination={false}
      />
      <Modal
        title={editingId ? t('formTitleEdit') : t('formTitleCreate')}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText={t('save')}
        cancelText={t('cancel')}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
      >
        <ProveedorForm form={form} onFinish={onFormFinish} />
      </Modal>
    </div>
  );
}
