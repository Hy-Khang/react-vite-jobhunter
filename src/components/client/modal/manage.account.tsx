import { Button, Col, ConfigProvider, Form, Modal, Row, Select, Skeleton, Table, Tabs, message, notification } from "antd";
import { isMobile } from "react-device-detect";
import type { TabsProps } from 'antd';
import { IResume, ISubscribers, IUser } from "@/types/backend";
import { useState, useEffect } from 'react';
import { callCreateSubscriber, callFetchAllSkill, callFetchResumeByUser, callFetchUserById, callGetSubscriberSkills, callUpdateSubscriber, callUpdateUser } from "@/config/api";
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { CheckSquareOutlined, MonitorOutlined } from "@ant-design/icons";
import { SKILLS_LIST } from "@/config/utils";
import { useAppSelector } from "@/redux/hooks";
import { ProForm, ProFormDigit, ProFormSelect, ProFormText } from "@ant-design/pro-components";
import enUS from 'antd/lib/locale/en_US';

interface IProps {
    open: boolean;
    onClose: (v: boolean) => void;
}

const UserResume = (props: any) => {
    const [listCV, setListCV] = useState<IResume[]>([]);
    const [isFetching, setIsFetching] = useState<boolean>(false);

    useEffect(() => {
        const init = async () => {
            setIsFetching(true);
            const res = await callFetchResumeByUser();
            if (res && res.data) {
                setListCV(res.data.result as IResume[])
            }
            setIsFetching(false);
        }
        init();
    }, [])

    const columns: ColumnsType<IResume> = [
        {
            title: 'STT',
            key: 'index',
            width: 50,
            align: "center",
            render: (text, record, index) => {
                return (
                    <>
                        {(index + 1)}
                    </>)
            }
        },
        {
            title: 'Công Ty',
            dataIndex: "companyName",
        },
        {
            title: 'Job title',
            dataIndex: ["job", "name"],
        },
        {
            title: 'Trạng thái',
            dataIndex: "status",
        },
        {
            title: 'Ngày rải CV',
            dataIndex: "createdAt",
            render(value, record, index) {
                return (
                    <>{dayjs(record.createdAt).format('DD-MM-YYYY HH:mm:ss')}</>
                )
            },
        },
        {
            title: 'Action',
            dataIndex: "",
            render(value, record, index) {
                return (
                    <a
                        href={`${import.meta.env.VITE_BACKEND_URL}/storage/resume/${record?.url}`}
                        target="_blank"
                    >Chi tiết</a>
                )
            },
        },
    ];

    return (
        <div>
            <Table<IResume>
                columns={columns}
                dataSource={listCV}
                loading={isFetching}
                pagination={false}
            />
        </div>
    )
}

const UserUpdateInfo = (props: any) => {
    const userLogin = useAppSelector(state => state.account.user);
    const [userDetail, setUserDetail] = useState<IUser | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [form] = Form.useForm();

    useEffect(() => {
        if (userLogin?.id) {
            const init = async () => {
                if (true) {
                    setIsLoading(true)
                    const res = await callFetchUserById(userLogin.id);
                    if (res && res.data) {
                        setUserDetail(res.data);
                    }
                    setIsLoading(false)
                }
            }
            init();
        }
    }, []);

    useEffect(() => {
        if (userDetail?.id) {
            form.setFieldsValue({
                ...userDetail,
                role: { label: userDetail.role?.name, value: userDetail.role?.id },
                company: { label: userDetail.company?.name, value: userDetail.company?.id },
            })

        }
    }, [userDetail]);

    const submitUser = async (valuesForm: any) => {
        const { name, email, password, address, age, gender, role, company } = valuesForm;
        if (userDetail?.id) {
            //update
            const user = {
                id: userLogin.id,
                name,
                email,
                password,
                age,
                gender,
                address,
                role: { id: role.value, name: "" },
                company: {
                    id: company.value,
                    name: company.label
                }
            }

            const res = await callUpdateUser(user);
            if (res.data) {
                message.success("Cập nhật user thành công");
                setUserDetail(res.data);
                form.resetFields();
            } else {
                notification.error({
                    message: 'Có lỗi xảy ra',
                    description: res.message
                });
            }
        }
    }

    return (
        <>
            <ConfigProvider locale={enUS}>
                {isLoading ?
                    <Skeleton />
                    :
                    <ProForm
                        initialValues={userDetail?.id ? {
                            ...userDetail,
                            role: { label: userDetail.role?.name, value: userDetail.role?.id },
                            company: { label: userDetail.company?.name, value: userDetail.company?.id },
                        } : {}}
                        onFinish={submitUser}
                        form={form}
                        submitter={
                            {
                                searchConfig: {
                                    submitText: "Cập nhật",

                                },
                                resetButtonProps: {
                                    style: {
                                        // Hide the reset button
                                        display: 'none',
                                    },
                                },
                                submitButtonProps: {
                                    icon: <CheckSquareOutlined />,
                                },
                            }
                        }
                    >
                        <Row gutter={16}>
                            <Col lg={12} md={12} sm={24} xs={24}>
                                <ProFormText
                                    label="Email"
                                    name="email"
                                    rules={[
                                        { required: true, message: 'Vui lòng không bỏ trống' },
                                        { type: 'email', message: 'Vui lòng nhập email hợp lệ' }
                                    ]}
                                    placeholder="Nhập email"
                                />
                            </Col>
                            <Col lg={12} md={12} sm={24} xs={24}>
                                <ProFormText
                                    label="Tên hiển thị"
                                    name="name"
                                    rules={[{ required: true, message: 'Vui lòng không bỏ trống' }]}
                                    placeholder="Nhập tên hiển thị"
                                />
                            </Col>
                            <Col lg={12} md={12} sm={24} xs={24}>
                                <ProFormDigit
                                    label="Tuổi"
                                    name="age"
                                    rules={[{ required: true, message: 'Vui lòng không bỏ trống' }]}
                                    placeholder="Nhập nhập tuổi"
                                />
                            </Col>
                            <Col lg={12} md={12} sm={24} xs={24}>
                                <ProFormSelect
                                    name="gender"
                                    label="Giới Tính"
                                    valueEnum={{
                                        MALE: 'Nam',
                                        FEMALE: 'Nữ',
                                        OTHER: 'Khác',
                                    }}
                                    placeholder="Chọn giới tính"
                                    rules={[{ required: true, message: 'Vui lòng chọn giới tính!' }]}
                                />
                            </Col>
                            <Col lg={24} md={24} sm={24} xs={24}>
                                <ProFormText
                                    label="Địa chỉ"
                                    name="address"
                                    rules={[{ required: true, message: 'Vui lòng không bỏ trống' }]}
                                    placeholder="Nhập địa chỉ"
                                />
                            </Col>
                            <Col lg={6} md={6} sm={24} xs={24}>
                                <ProForm.Item
                                    name="role"
                                    label="Vai trò"
                                    hidden
                                >
                                </ProForm.Item>
                            </Col>
                            <Col lg={12} md={12} sm={24} xs={24}>
                                <ProForm.Item
                                    name="company"
                                    label="Thuộc Công Ty"
                                    hidden
                                >
                                </ProForm.Item>
                            </Col>
                            <Col lg={12} md={12} sm={24} xs={24}>
                                <ProFormText.Password
                                    label="Password"
                                    name="password"
                                    hidden
                                />
                            </Col>
                        </Row>
                    </ProForm>
                }
            </ConfigProvider>
        </>
    )
}

const JobByEmail = (props: any) => {
    const [form] = Form.useForm();
    const user = useAppSelector(state => state.account.user);
    const [optionsSkills, setOptionsSkills] = useState<{
        label: string;
        value: string;
    }[]>([]);

    const [subscriber, setSubscriber] = useState<ISubscribers | null>(null);

    useEffect(() => {
        const init = async () => {
            await fetchSkill();
            const res = await callGetSubscriberSkills();
            if (res && res.data) {
                setSubscriber(res.data);
                const d = res.data.skills;
                const arr = d.map((item: any) => {
                    return {
                        label: item.name as string,
                        value: item.id + "" as string
                    }
                });
                form.setFieldValue("skills", arr);
            }
        }
        init();
    }, [])

    const fetchSkill = async () => {
        let query = `page=1&size=100&sort=createdAt,desc`;

        const res = await callFetchAllSkill(query);
        if (res && res.data) {
            const arr = res?.data?.result?.map(item => {
                return {
                    label: item.name as string,
                    value: item.id + "" as string
                }
            }) ?? [];
            setOptionsSkills(arr);
        }
    }

    const onFinish = async (values: any) => {
        const { skills } = values;

        const arr = skills?.map((item: any) => {
            if (item?.value) return { id: item.value };
            else return { id: item }
        });

        if (!subscriber?.id) {
            //create subscriber
            const data = {
                email: user.email,
                name: user.name,
                skills: arr
            }

            const res = await callCreateSubscriber(data);
            if (res.data) {
                message.success("Cập nhật thông tin thành công");
                setSubscriber(res.data);
            } else {
                notification.error({
                    message: 'Có lỗi xảy ra',
                    description: res.message
                });
            }


        } else {
            //update subscriber
            const res = await callUpdateSubscriber({
                id: subscriber?.id,
                skills: arr
            });
            if (res.data) {
                message.success("Cập nhật thông tin thành công");
                setSubscriber(res.data);
            } else {
                notification.error({
                    message: 'Có lỗi xảy ra',
                    description: res.message
                });
            }
        }


    }

    return (
        <>
            <Form
                onFinish={onFinish}
                form={form}
            >
                <Row gutter={[20, 20]}>
                    <Col span={24}>
                        <Form.Item
                            label={"Kỹ năng"}
                            name={"skills"}
                        // rules={[{ required: true, message: 'Vui lòng chọn ít nhất 1 skill!' }]}

                        >
                            <Select
                                mode="multiple"
                                allowClear
                                suffixIcon={null}
                                style={{ width: '100%' }}
                                placeholder={
                                    <>
                                        <MonitorOutlined /> Tìm theo kỹ năng...
                                    </>
                                }
                                optionLabelProp="label"
                                options={optionsSkills}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={24}>
                        <Button onClick={() => form.submit()}>Cập nhật</Button>
                    </Col>
                </Row>
            </Form>
        </>
    )
}

const ManageAccount = (props: IProps) => {
    const { open, onClose } = props;

    const onChange = (key: string) => {
        // console.log(key);
    };

    const items: TabsProps['items'] = [
        {
            key: 'user-resume',
            label: `Rải CV`,
            children: <UserResume />,
        },
        {
            key: 'email-by-skills',
            label: `Nhận Jobs qua Email`,
            children: <JobByEmail />,
        },
        {
            key: 'user-update-info',
            label: `Cập nhật thông tin`,
            children: <UserUpdateInfo />,
        },
        {
            key: 'user-password',
            label: `Thay đổi mật khẩu`,
            children: `//todo`,
        },
    ];


    return (
        <>
            <Modal
                title="Quản lý tài khoản"
                open={open}
                onCancel={() => onClose(false)}
                maskClosable={false}
                footer={null}
                destroyOnClose={true}
                width={isMobile ? "100%" : "1000px"}
            >

                <div style={{ minHeight: 400 }}>
                    <Tabs
                        defaultActiveKey="user-resume"
                        items={items}
                        onChange={onChange}
                    />
                </div>

            </Modal>
        </>
    )
}

export default ManageAccount;