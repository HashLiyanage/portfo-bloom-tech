import React from "react";
import { useStyles } from "./styles";
import { Carousel } from "@mantine/carousel";
import { Paper } from "@mantine/core";
import { BASE_URL } from "@api";

interface CardProps {
  image: string;
}
// eslint-disable-next-line react-refresh/only-export-components
const Card: React.FC<CardProps> = ({ image }) => {
  const { classes } = useStyles();

  return (
    <Paper
      shadow="md"
      // p="xl"
      radius="md"
      sx={{ backgroundImage: `url(${image})` }}
      className={classes.card}
    >
      {/* <div>
        <Text className={classes.category} size="xs">
          {category}
        </Text>
        <Title order={3} className={classes.title}>
          {title}
        </Title>
      </div>
      <Button variant="white" color="dark">
        Read article
      </Button> */}
    </Paper>
  );
};

interface OwnProps {
  images: string[];
}

export const _ServiceImageSlider: React.FC<OwnProps> = ({ images }) => {
  useStyles();
  // const mobile = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
  const slides = images.map((url) => {
    console.log(`${BASE_URL}/${url}`);
    return (
      <Carousel.Slide key={url}>
        <Card image={`${BASE_URL}/${url}`} />
      </Carousel.Slide>
    );
  });

  return (
    <Carousel
      slideSize="50%"
      // breakpoints={[{ maxWidth: "sm", slideSize: "100%", slideGap: rem(2) }]}
      slideGap="sm"
      align="center"
      slidesToScroll={1}
      withControls
      controlsOffset={"xl"}
    >
      {slides}
    </Carousel>
  );
};
