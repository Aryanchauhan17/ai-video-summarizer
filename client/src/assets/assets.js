import logo from './logo.svg'
import logo_icon from './logo_icon.svg'
import facebook_icon from './facebook_icon.svg'
import instagram_icon from './instagram_icon.svg'
import twitter_icon from './twitter_icon.svg'
import star_icon from './star_icon.svg'
import rating_star from './rating_star.svg'
import sample_img_1 from './sample_img_1.png'
import sample_img_2 from './sample_img_2.png'
import profile_img_1 from './profile_img_1.png'
import profile_img_2 from './profile_img_2.png'
import step_icon_1 from './step_icon_1.svg'
import step_icon_2 from './step_icon_2.svg'
import step_icon_3 from './step_icon_3.svg'
import email_icon from './email_icon.svg'
import lock_icon from './lock_icon.svg'
import cross_icon from './cross_icon.svg'
import star_group from './star_group.png'
import credit_star from './credit_star.svg'
import profile_icon from './profile_icon.png'

export const assets = {
    logo,
    logo_icon,
    facebook_icon,
    instagram_icon,
    twitter_icon,
    star_icon,
    rating_star,
    sample_img_1,
    sample_img_2,
    email_icon,
    lock_icon,
    cross_icon,
    star_group,
    credit_star,
    profile_icon
}

export const stepsData = [
    {
      title: 'Paste a YouTube Link',
      description: 'Enter any YouTube video URL — our system automatically extracts the video ID and retrieves its transcript.',
      icon: step_icon_1,
    },
    {
      title: 'Let AI Do the Work',
      description: 'Our intelligent summarization engine processes the transcript and generates a clear, concise summary in seconds.',
      icon: step_icon_2,
    },
    {
      title: 'View & Copy Summary',
      description: 'Instantly read the final summary, copy it, or download it for notes, study, or quick reference.',
      icon: step_icon_3,
    },
  ];

export const testimonialsData = [
    {
        image:profile_img_1,
        name:'Ayush Singh',
        role:'Educator',
        stars:5,
        text:`SummariZe is incredibly helpful for reviewing long lecture and tutorial videos. I get concise summaries that help me prepare classes quickly and stay updated without spending hours watching content. `
    },
    {
        image:profile_img_2,
        name:'Hariom Tiwari',
        role:'Content Creator',
        stars:4,
        text:`As a creator, I research tons of videos. This tool summarizes them in seconds and helps me plan my content faster. Highly recommended for productivity!`
    },
    {
        image:profile_img_1,
        name:'Abhinav Sharma',
        role:' Student',
        stars:5,
        text:`Perfect for studying! I paste any educational video link and instantly get a clean summary. Makes revision easy and saves a lot of time during exams.`
    },
]

export const plans = [
    {
      id: 'Basic',
      price: 10,
      credits: 100,
      desc: 'Best for personal use.'
    },
    {
      id: 'Advanced',
      price: 50,
      credits: 500,
      desc: 'Best for business use.'
    },
    {
      id: 'Business',
      price: 250,
      credits: 5000,
      desc: 'Best for enterprise use.'
    },
  ]