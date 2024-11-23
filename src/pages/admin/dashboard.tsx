import { callFetchCompany, callFetchJob, callFetchUser } from "@/config/api";
import { useAppSelector } from "@/redux/hooks";
import { ICompany } from "@/types/backend";
import { Card, Col, Row, Statistic } from "antd";
import { useEffect, useState } from "react";
import CountUp from 'react-countup';

const DashboardPage = () => {
    const [companies, setCompanies] = useState(0);
    const [users, setUsers] = useState(0);
    const [jobs, setJobs] = useState(0);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        let query = ``;
        const resCompany = await callFetchCompany(query);
        const resUser = await callFetchUser(query);
        const resJob = await callFetchJob(query);

        if (resCompany && resCompany.data) {
            setCompanies(resCompany.data.meta.total)
        }
        if (resUser && resUser.data) {
            setUsers(resUser.data.meta.total)
        }
        if (resJob && resJob.data) {
            setJobs(resJob.data.meta.total)
        }
    }

    const formatter = (value: number | string) => {
        return (
            <CountUp end={Number(value)} separator="," />
        );
    };

    return (
        <Row gutter={[20, 20]}>
            <Col span={24} md={8}>
                <Card title="Company" bordered={false} >
                    <Statistic
                        title="Active Companies"
                        value={companies}
                        formatter={formatter}
                    />

                </Card>
            </Col>
            <Col span={24} md={8}>
                <Card title="User" bordered={false} >
                    <Statistic
                        title="Active Users"
                        value={users}
                        formatter={formatter}
                    />
                </Card>
            </Col>
            <Col span={24} md={8}>
                <Card title="Job" bordered={false} >
                    <Statistic
                        title="Active Jobs"
                        value={jobs}
                        formatter={formatter}
                    />
                </Card>
            </Col>

        </Row>
    )
}

export default DashboardPage;