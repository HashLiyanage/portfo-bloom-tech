import { Button, Card, Collapse, Flex, Radio, Stack, Image } from '@mantine/core'
import { DateTimePicker } from '@mantine/dates'
import { IconChevronDown } from '@tabler/icons-react'
import React, { useState } from 'react'

const Filters = (props) => {

    const [opened, setOpened] = useState(false);
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(false);


    return (
        <>
            {/* <Button
                size="sm"
                variant="light"
                style={{
                    position: "fixed",
                    top: "60px",   // distance below the header
                    right: "150px", // align to right side
                    zIndex: 10
                }}
                onClick={() => props.setShowhide(!props.showhide)}
            >
                <Image src={'../../src/assets/app-images/icons8-location-96.png'} width={20} height={20} />
                {
                    props.showhide == true ? 'Hide Pois' : 'Show Pois'
                }
            </Button> */}
            <Button
                size="sm"
                variant="white"
                style={{
                    position: "fixed",
                    top: "62px",
                    right: "16px",
                    zIndex: 10,
                    border: "1px solid #e6e8eb",
                    boxShadow: "0 4px 12px rgba(16,24,40,0.08)",
                    color: "#0f1d2a",
                    fontWeight: 600,
                    paddingRight: 10,
                }}
                onClick={() => setOpened((o) => !o)}
            >
                Filters
                <IconChevronDown
                    size={16}
                    style={{
                        marginLeft: 6,
                        transition: "transform 0.3s ease",
                        transform: opened ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                />
            </Button>

            <Collapse in={opened}>
                <Flex
                    direction="column"
                    justify="center"
                    align="start"
                    mb={16}
                    mt={8}
                    w="100%"
                    style={{
                        background: "#ffffff",
                        border: "1px solid #e6e8eb",
                        borderRadius: 12,
                        padding: 14,
                        boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
                    }}
                >
                    {/* Header row */}
                    {/* <Flex justify="space-between" align="center" w="100%" mb={10}> */}
                    {/* <Text fw={700} size="xl" c={colors.titleText}>
            Modify your view
          </Text> */}
                    {/* </Flex> */}

                    {/* <Divider my="sm" color={colors.iconGray} w="100%" /> */}

                    {/* Cards row */}
                    <Flex direction="row" justify="space-between" align="stretch" gap={14} w="100%">
                        {/* Card 1 */}
                        <Card padding="md" radius="md" w="25%" style={{ background: "#fafbfc", border: "1px solid #eceef1" }}>
                            <DateTimePicker
                                label="Pick date"
                                placeholder="Pick date"
                                value={startDate}
                                onChange={setStartDate}
                                popoverProps={{ withinPortal: true, zIndex: 9999 }}
                            />

                            <DateTimePicker
                                label="Drop off date"
                                placeholder="Drop off"
                                value={endDate}
                                onChange={setEndDate}
                                popoverProps={{ withinPortal: true, zIndex: 9999 }}
                            />
                        </Card>

                        {/* Card 2 */}
                        <Card padding="md" radius="md" w="25%" style={{ background: "#fafbfc", border: "1px solid #eceef1" }}>
                            <Radio.Group
                                name="containersstatus"
                                value={props.emptyselect}
                                onChange={props.setEmptySelect}
                            >
                                <Stack mt="xs">
                                    <Radio value="allcontainer" label="All containers" />
                                    <Radio value="empty" label="Empty containers" />
                                    <Radio value="loaded" label="Loaded containers" />
                                </Stack>
                            </Radio.Group>
                        </Card>

                        <Card padding="md" radius="md" w="25%" style={{ background: "#fafbfc", border: "1px solid #eceef1" }}>
                            <Radio.Group
                                name="pickupsstatus"
                                value={props.pickupselect}
                                onChange={props.setPickupSelect}
                            // label="Select your favorite framework/library"
                            >
                                <Stack mt="xs">
                                    <Radio value="allpicks" label="All" />
                                    <Radio value="allpickups" label="Pickups" />
                                    <Radio value="alldropoffs" label="Drop Offs" />
                                </Stack>
                            </Radio.Group>
                        </Card>


                        <Card padding="md" radius="md" w="25%" style={{ background: "#fafbfc", border: "1px solid #eceef1" }}>
                            <Radio.Group
                                name="trucksstatus"
                                value={props.trucks}
                                onChange={props.setTrucks}
                            // label="Select your favorite framework/library"
                            >
                                <Stack mt="xs">
                                    <Radio value="alltrucks" label="All Trucks" />
                                    <Radio value="onlinetrucks" label="Online Trucks" />
                                    <Radio value="offlinetrucks" label="Offline Trucks" />
                                </Stack>
                            </Radio.Group>
                        </Card>


                    </Flex>
                </Flex>
            </Collapse>
        </>
    )
}

export default Filters;